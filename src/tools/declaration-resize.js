import { mountExamCropTool } from '/assets/js/exam-crop-tool.js';

export function mount(container) {
  mountExamCropTool(container, {
    presets: [
      { id: 'standard', label: 'Standard (800×400 px, 50–100 KB)', width: 800, height: 400, minKb: 50, maxKb: 100 },
      { id: 'compact', label: 'Compact (600×300 px, 20–50 KB)', width: 600, height: 300, minKb: 20, maxKb: 50 },
    ],
    defaultWidth: 800,
    defaultHeight: 400,
    defaultMinKb: 50,
    defaultMaxKb: 100,
    actionLabel: 'Resize Declaration',
    outputFilename: 'declaration.jpg',
    dropzoneTitle: 'Drop a handwritten declaration image here, or click to choose',
    resultAlt: 'Resized handwritten declaration preview',
  });
}
