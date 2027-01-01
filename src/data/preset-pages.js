export const PRESET_PAGES = [
  {
    slug: 'compress-image-to-20kb',
    toolSlug: 'compress-image',
    category: 'image',
    name: 'Compress Image to 20 KB',
    title: 'Compress Image to 20 KB — ExamReady',
    description: 'Reduce any JPG, PNG, or WebP image to 20 KB or less in your browser for online forms.',
    desc: 'Shrink a photo, signature, or thumb impression to 20 KB or less directly in your browser.',
    accept: 'image/*',
    multiple: true,
    actionLabel: 'Compress to 20 KB',
    optionDefaults: { mode: 'maxkb', maxKb: 20, format: 'image/jpeg' },
    howTo: [
      'Drop or choose your image file (JPG, PNG, or WebP, up to 25 MB).',
      'Keep "Under Max KB target" selected with Max KB set to 20.',
      'Click Compress to 20 KB and download your compressed JPG.',
    ],
    faqs: [
      {
        q: 'When do I need a 20 KB image?',
        a: 'Many online application portals require signatures or thumb impressions to be 20 KB or smaller.',
      },
      {
        q: 'What if quality reduction alone cannot reach 20 KB?',
        a: 'The tool automatically scales down large pixel dimensions step by step until the file fits under 20 KB.',
      },
      {
        q: 'Is my image uploaded to any server?',
        a: 'No. Compression runs completely inside your browser on your own device.',
      },
    ],
  },
  {
    slug: 'compress-image-to-50kb',
    toolSlug: 'compress-image',
    category: 'image',
    name: 'Compress Image to 50 KB',
    title: 'Compress Image to 50 KB — ExamReady',
    description: 'Compress a passport photo or document image to 50 KB or less offline in your browser.',
    desc: 'Reduce your photo or scanned image to 50 KB or less while keeping it clear and readable.',
    accept: 'image/*',
    multiple: true,
    actionLabel: 'Compress to 50 KB',
    optionDefaults: { mode: 'maxkb', maxKb: 50, format: 'image/jpeg' },
    howTo: [
      'Drop or choose your photo or scan (up to 25 MB).',
      'Verify Max KB is set to 50 (you can adjust it anytime).',
      'Click Compress to 50 KB and download the output file.',
    ],
    faqs: [
      {
        q: 'Is 50 KB a common limit for passport photos?',
        a: 'Yes. Many Indian exam forms ask for passport photos between 20 KB and 50 KB. Always check your exam notification.',
      },
      {
        q: 'Will my photo stay sharp at 50 KB?',
        a: 'The tool searches for the highest JPEG quality that stays at or below 50 KB before resizing.',
      },
      {
        q: 'Are my photos stored anywhere?',
        a: 'No. Everything runs locally in your browser and nothing leaves your device.',
      },
    ],
  },
  {
    slug: 'compress-image-to-100kb',
    toolSlug: 'compress-image',
    category: 'image',
    name: 'Compress Image to 100 KB',
    title: 'Compress Image to 100 KB — ExamReady',
    description: 'Compress certificates, handwritten declarations, and photos to 100 KB or less in your browser.',
    desc: 'Shrink scanned documents, declarations, and photos to 100 KB or less without losing legibility.',
    accept: 'image/*',
    multiple: true,
    actionLabel: 'Compress to 100 KB',
    optionDefaults: { mode: 'maxkb', maxKb: 100, format: 'image/jpeg' },
    howTo: [
      'Drop or choose your scanned image or declaration (up to 25 MB).',
      'Confirm Max KB is set to 100 and choose JPG or WebP format.',
      'Click Compress to 100 KB and download your file.',
    ],
    faqs: [
      {
        q: 'What is 100 KB commonly used for?',
        a: 'Handwritten declarations, caste/category certificates, and mark sheet scans often have a 100 KB maximum limit.',
      },
      {
        q: 'Can I compress multiple images to 100 KB at once?',
        a: 'Yes. Select multiple images and download each compressed file.',
      },
      {
        q: 'Does this upload my documents?',
        a: 'No. All compression happens locally in your browser.',
      },
    ],
  },
  {
    slug: 'signature-resize-10-to-20kb',
    toolSlug: 'signature-resize',
    category: 'exam',
    name: 'Signature Resize 10–20 KB',
    title: 'Signature Resize 10–20 KB — ExamReady',
    description: 'Crop and resize your signature to 300×120 px and strictly between 10 KB and 20 KB.',
    desc: 'Crop your signature manually and size it to 300×120 px within 10–20 KB in your browser.',
    accept: 'image/*',
    multiple: false,
    actionLabel: 'Resize Signature',
    howTo: [
      'Drop or choose a clear photo or scan of your signature on white paper.',
      'Drag and zoom inside the crop box so your full signature fits cleanly.',
      'Click Resize Signature to download a 300×120 px JPEG between 10 KB and 20 KB.',
    ],
    faqs: [
      {
        q: 'How does it stay above 10 KB if my signature is very small?',
        a: 'If the JPEG is under 10 KB, a standard JPEG comment segment is inserted so the file meets the 10 KB minimum.',
      },
      {
        q: 'Can I change the 300×120 px dimensions?',
        a: 'Yes. Width, Height, Min KB, and Max KB are all editable. Check your exam notification for exact limits.',
      },
      {
        q: 'Is my signature uploaded anywhere?',
        a: 'No. Cropping and KB sizing run locally in your browser.',
      },
    ],
  },
];
