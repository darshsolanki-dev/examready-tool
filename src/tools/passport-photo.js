import { mountExamCropTool } from '/assets/js/exam-crop-tool.js';

export function mount(container) {
  mountExamCropTool(container, {
    presets: [
      { id: 'standard', label: 'Standard (350×450 px, 20–50 KB)', width: 350, height: 450, minKb: 20, maxKb: 50 },
      { id: 'compact', label: 'Compact (200×230 px, 20–50 KB)', width: 200, height: 230, minKb: 20, maxKb: 50 },
    ],
    actionLabel: 'Create Passport Photo',
    outputFilename: 'passport-photo.jpg',
    dropzoneTitle: 'Drop a photo here, or click to choose',
    resultAlt: 'Resized passport photo preview',
  });
}
