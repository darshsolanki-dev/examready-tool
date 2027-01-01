/* global importScripts, Module */
importScripts('/vendor/qpdf/qpdf.js');

self.onmessage = async (event) => {
  const { id, inputBytes, args } = event.data || {};
  const stderr = [];
  // this qpdf build writes errors to console.error, not printErr
  console.error = (...parts) => stderr.push(parts.join(' '));

  try {
    const qpdf = await Module({
      locateFile: () => '/vendor/qpdf/qpdf.wasm',
      print: () => {},
      printErr: (msg) => stderr.push(String(msg)),
    });

    qpdf.FS.writeFile('input.pdf', new Uint8Array(inputBytes));

    let exitCode = 0;
    try {
      exitCode = qpdf.callMain(args);
    } catch (err) {
      stderr.push(String(err?.message || err));
      exitCode = typeof err?.status === 'number' ? err.status : 2;
    }

    if (exitCode === 0 || exitCode === 3) {
      const outputBytes = qpdf.FS.readFile('output.pdf');
      const copy = new Uint8Array(outputBytes.byteLength);
      copy.set(outputBytes);
      self.postMessage(
        { id, ok: true, outputBytes: copy.buffer, stderr: stderr.join('\n') },
        [copy.buffer],
      );
      return;
    }

    self.postMessage({
      id,
      ok: false,
      exitCode,
      stderr: stderr.join('\n'),
    });
  } catch (err) {
    self.postMessage({
      id,
      ok: false,
      exitCode: 2,
      stderr: stderr.concat(String(err?.message || err)).join('\n'),
    });
  }
};
