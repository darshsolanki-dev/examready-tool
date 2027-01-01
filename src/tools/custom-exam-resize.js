import { mountExamCropTool } from '/assets/js/exam-crop-tool.js';

export function mount(container) {
  mountExamCropTool(container, {
    presets: [
      { id: 'photo', label: 'Photo (350×450 px, 20–50 KB)', width: 350, height: 450, minKb: 20, maxKb: 50 },
      { id: 'sign', label: 'Signature (300×120 px, 10–20 KB)', width: 300, height: 120, minKb: 10, maxKb: 20 },
      { id: 'square', label: 'Square (240×240 px, 10–30 KB)', width: 240, height: 240, minKb: 10, maxKb: 30 },
    ],
    defaultWidth: 350,
    defaultHeight: 450,
    defaultMinKb: 20,
    defaultMaxKb: 50,
    actionLabel: 'Resize Image',
    outputFilename: 'exam-image.jpg',
    dropzoneTitle: 'Drop an image here, or click to choose',
    resultAlt: 'Resized exam image preview',
  });
}
