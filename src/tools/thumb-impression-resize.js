import { mountExamCropTool } from '/assets/js/exam-crop-tool.js';

export function mount(container) {
  mountExamCropTool(container, {
    presets: [
      { id: 'square', label: 'Square (240×240 px, 10–20 KB)', width: 240, height: 240, minKb: 10, maxKb: 20 },
      { id: 'wide', label: 'Wide (300×150 px, 10–20 KB)', width: 300, height: 150, minKb: 10, maxKb: 20 },
    ],
    defaultWidth: 240,
    defaultHeight: 240,
    defaultMinKb: 10,
    defaultMaxKb: 20,
    actionLabel: 'Resize Thumb Impression',
    outputFilename: 'thumb-impression.jpg',
    dropzoneTitle: 'Drop a thumb impression image here, or click to choose',
    resultAlt: 'Resized thumb impression preview',
  });
}
