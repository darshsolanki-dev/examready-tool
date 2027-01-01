import { mountExamCropTool } from '/assets/js/exam-crop-tool.js';

export function mount(container) {
  mountExamCropTool(container, {
    presets: [
      { id: 'standard', label: 'Standard (300×120 px, 10–20 KB)', width: 300, height: 120, minKb: 10, maxKb: 20 },
      { id: 'compact', label: 'Compact (140×60 px, 10–20 KB)', width: 140, height: 60, minKb: 10, maxKb: 20 },
    ],
    actionLabel: 'Resize Signature',
    outputFilename: 'signature.jpg',
    dropzoneTitle: 'Drop a signature image here, or click to choose',
    resultAlt: 'Resized signature preview',
  });
}
