export const CATEGORIES = [
  { id: 'exam', name: 'Exam & Photo', desc: 'Photo, signature, and declaration sizing for application forms.' },
  { id: 'image', name: 'Image', desc: 'Compress, resize, crop, convert, and extract text from images.' },
  { id: 'pdf', name: 'PDF', desc: 'Merge, split, compress, unlock, protect, and edit PDF files.' },
  { id: 'utilities', name: 'Utilities', desc: 'Calculators, word counter, and QR code generator.' },
];

export const TOOLS = [
  // Exam and photo (10)
  {
    slug: 'passport-photo',
    name: 'Passport Photo Resize',
    category: 'exam',
    desc: 'Crop and resize a photo to 350×450 px and 20–50 KB.',
    accept: 'image/*',
    multiple: false,
    actionLabel: 'Create Passport Photo',
    keywords: ['photo', 'passport', '350x450', 'kb', 'ssc', 'upsc', 'exam'],
    popular: true,
    built: true,
    intro:
      'Use this tool to crop your portrait photo to exact pixel dimensions and keep the JPEG file size inside a required KB range. Everything runs in your browser, so your photo stays on your device.',
    mistakes: [
      'Cropping too close to the head or cutting off the top of your hair or shoulders.',
      'Uploading a blurry or dimly lit photo that becomes hard to recognize after compression.',
      'Skipping the official exam notification — always verify width, height, and KB limits before uploading.',
    ],
    howTo: [
      'Choose or drop a portrait photo (JPG, PNG, or WebP, up to 25 MB).',
      'Drag and zoom inside the crop box to position your face and shoulders.',
      'Click Create Passport Photo and download your 350×450 px JPEG within 20–50 KB.',
    ],
    faqs: [
      {
        q: 'Are my photos uploaded to any server?',
        a: 'No. Cropping and KB compression run entirely inside your browser. Your photo never leaves your device.',
      },
      {
        q: 'How does it keep the file between 20 KB and 50 KB?',
        a: 'It searches for the highest JPEG quality at or below Max KB, and pads with a standard JPEG comment segment if the result is below Min KB.',
      },
      {
        q: 'Can I change the width, height, or KB limits?',
        a: 'Yes. You can pick a common preset or edit Width, Height, Min KB, and Max KB directly. Always check your exam notification for exact requirements.',
      },
    ],
  },
  {
    slug: 'signature-resize',
    name: 'Signature Resize',
    category: 'exam',
    desc: 'Crop and resize your signature to 300×120 px and 10–20 KB.',
    accept: 'image/*',
    multiple: false,
    actionLabel: 'Resize Signature',
    keywords: ['signature', 'sign', '300x120', 'kb', 'exam'],
    popular: true,
    built: true,
    intro:
      'Crop a photo or scan of your signature and resize it to a clean JPEG within your chosen KB limits. All cropping and compression happen locally in your browser.',
    mistakes: [
      'Signing on lined or dark paper — plain white unruled paper gives the cleanest result.',
      'Cutting off the start or end stroke of your signature inside the crop box.',
      'Using a very dim photo with heavy shadows instead of cleaning it first with Signature Cleaner.',
    ],
    howTo: [
      'Choose or drop a photo or scan of your signature (JPG, PNG, or WebP, up to 25 MB).',
      'Drag and zoom inside the crop box so your full signature fits cleanly inside the frame.',
      'Click Resize Signature and download your 300×120 px JPEG within 10–20 KB.',
    ],
    faqs: [
      {
        q: 'Are my signature images uploaded anywhere?',
        a: 'No. Cropping and KB sizing run locally in your browser. Your signature never leaves your device.',
      },
      {
        q: 'How does it keep the file between 10 KB and 20 KB?',
        a: 'It searches for the highest JPEG quality at or below Max KB, and pads with a standard JPEG comment segment if the result is below Min KB.',
      },
      {
        q: 'Can I change the width, height, or KB range?',
        a: 'Yes. Pick a preset or edit Width, Height, Min KB, and Max KB directly. Always check your exam notification for exact requirements.',
      },
    ],
  },
  {
    slug: 'custom-exam-resize',
    name: 'Custom Exam Photo & KB Resize',
    category: 'exam',
    desc: 'Resize any image to exact width, height, and min/max KB limits.',
    accept: 'image/*',
    multiple: false,
    actionLabel: 'Resize Image',
    keywords: ['custom', 'dimensions', 'kb', 'size', 'form'],
    built: true,
    intro:
      'When an application form asks for non-standard pixel dimensions or a strict KB range, set your own Width, Height, Min KB, and Max KB here. Your image is cropped and sized directly in your browser.',
    mistakes: [
      'Swapping Width and Height values by mistake (for example, entering 450×350 instead of 350×450).',
      'Setting Max KB lower than Min KB or leaving too narrow a KB range for very large pixel dimensions.',
      'Uploading a blank or over-cropped frame without checking the preview image.',
    ],
    howTo: [
      'Choose or drop any JPG, PNG, or WebP image (up to 25 MB).',
      'Enter your exact Width, Height, Min KB, and Max KB, then drag and zoom to crop.',
      'Click Resize Image and download the JPEG sized within your KB range.',
    ],
    faqs: [
      {
        q: 'Are my images uploaded to a server?',
        a: 'No. All cropping, resizing, and KB compression run locally in your browser.',
      },
      {
        q: 'What if my image is smaller than Min KB?',
        a: 'A standard JPEG comment segment is added so the final file meets the minimum KB requirement without distorting the image.',
      },
      {
        q: 'Can I use any custom dimensions?',
        a: 'Yes, you can enter any width and height between 50 and 3000 pixels. Always check your exam notification for exact requirements.',
      },
    ],
  },
  {
    slug: 'thumb-impression-resize',
    name: 'Thumb Impression Resize',
    category: 'exam',
    desc: 'Crop and resize a thumb impression to custom dimensions and KB.',
    accept: 'image/*',
    multiple: false,
    actionLabel: 'Resize Thumb Impression',
    keywords: ['thumb', 'impression', 'fingerprint', 'kb'],
    built: true,
    intro:
      'Crop your scanned or photographed thumb impression and resize it to the exact pixel and KB limits your form requires. Everything is processed locally on your device.',
    mistakes: [
      'Using an over-inked or smudged thumbprint where ridge lines are unreadable.',
      'Leaving large empty paper margins around the thumbprint instead of framing it closely.',
      'Forgetting to check whether your form asks for left or right thumb impression before scanning.',
    ],
    howTo: [
      'Choose or drop a scan or photo of your thumb impression (up to 25 MB).',
      'Pick a preset or enter custom Width, Height, Min KB, and Max KB, then crop.',
      'Click Resize Thumb Impression and download the JPEG file.',
    ],
    faqs: [
      {
        q: 'Are my thumb impression images uploaded?',
        a: 'No. All cropping and compression run locally in your browser. Nothing is uploaded.',
      },
      {
        q: 'Can I set my own dimensions and KB range?',
        a: 'Yes. Width, Height, Min KB, and Max KB are all editable. Check your exam notification for exact requirements.',
      },
      {
        q: 'What if the image is smaller than Min KB?',
        a: 'A standard JPEG comment segment is added so the final file meets the minimum KB limit.',
      },
    ],
  },
  {
    slug: 'photo-name-date',
    name: 'Photo with Name & Date',
    category: 'exam',
    desc: 'Add a clean name and date strip below your passport photo.',
    accept: 'image/*',
    multiple: false,
    actionLabel: 'Add Name & Date',
    keywords: ['name', 'date', 'strip', 'dop', 'passport', 'photo'],
    popular: true,
    built: true,
    intro:
      'Crop your passport photo and place a neat white strip with your name and date of photo (DOP) at the bottom. The final JPEG is sized to your chosen pixel dimensions and KB range in your browser.',
    mistakes: [
      'Typing a spelling or date format that does not match your application form.',
      'Cropping too low so your chin touches the bottom strip.',
      'Using a very narrow image width with a long name, which shrinks the text to fit.',
    ],
    howTo: [
      'Choose or drop your portrait photo (up to 25 MB).',
      'Type your name and date of photo, then drag and zoom to crop.',
      'Click Add Name & Date and download the JPEG within your KB range.',
    ],
    faqs: [
      {
        q: 'Are my photo and name uploaded anywhere?',
        a: 'No. Everything is drawn and compressed locally in your browser.',
      },
      {
        q: 'What format should I use for the date?',
        a: 'DD-MM-YYYY is prefilled, and you can type any format requested by your exam form.',
      },
      {
        q: 'Can I adjust the final pixel size and KB range?',
        a: 'Yes. Width, Height, Min KB, and Max KB are editable. Check your exam notification for exact requirements.',
      },
    ],
  },
  {
    slug: 'photo-signature-joiner',
    name: 'Photo & Signature Joiner',
    category: 'exam',
    desc: 'Stack your photo and signature into a single combined image.',
    accept: 'image/*',
    multiple: true,
    actionLabel: 'Join Photo & Signature',
    keywords: ['join', 'combine', 'stack', 'photo', 'signature'],
    built: true,
    intro:
      'Crop your passport photo and signature separately and combine them vertically into one JPEG image. All cropping, stacking, and KB sizing happen locally in your browser.',
    mistakes: [
      'Uploading the signature into the photo box and the photo into the signature box.',
      'Setting a signature height that is too tall or too short for the aspect ratio of your signature.',
      'Forgetting to check the combined preview before downloading.',
    ],
    howTo: [
      'Choose or drop your photo in box 1 and your signature in box 2.',
      'Drag and zoom each image in its crop box, and adjust dimensions or KB limits if needed.',
      'Click Join Photo & Signature and download the combined JPEG.',
    ],
    faqs: [
      {
        q: 'Are my photo and signature uploaded anywhere?',
        a: 'No. Both images are cropped, stacked, and compressed locally in your browser.',
      },
      {
        q: 'Can I set separate heights for the photo and signature?',
        a: 'Yes. Width, Photo height, Signature height, Min KB, and Max KB are all editable. Check your exam notification for exact requirements.',
      },
      {
        q: 'What format is the combined file?',
        a: 'It exports a single JPEG image with your photo on top and your signature directly below.',
      },
    ],
  },
  {
    slug: 'passport-sheet',
    name: 'Passport Photo Sheet',
    category: 'exam',
    desc: 'Repeat one passport photo across a printable 4×6 in or A4 sheet.',
    accept: 'image/*',
    multiple: false,
    actionLabel: 'Create Photo Sheet',
    keywords: ['sheet', 'print', '4x6', 'a4', 'passport', 'grid'],
    built: true,
    intro:
      'Arrange copies of one cropped passport photo onto a 300 DPI 4×6 in or A4 sheet ready for printing. The sheet is generated locally in your browser.',
    mistakes: [
      'Printing with "Fit to page" or scaling turned on in your printer settings, which shrinks the photo size.',
      'Setting a very small gap when you plan to cut photos by hand with scissors.',
      'Using a low-resolution source photo that looks pixelated when printed at 300 DPI.',
    ],
    howTo: [
      'Choose or drop your portrait photo (up to 25 MB).',
      'Pick 4×6 in or A4 paper size and drag/zoom to crop your photo.',
      'Click Create Photo Sheet and download the print-ready JPEG.',
    ],
    faqs: [
      {
        q: 'How many photos fit on one sheet?',
        a: 'At 300 DPI, 8 photos fit on a 4×6 in sheet (2×4) and 30 photos fit on an A4 sheet (5×6) with default spacing.',
      },
      {
        q: 'Are my photos uploaded to a server?',
        a: 'No. The printable sheet is generated locally in your browser.',
      },
      {
        q: 'Can I turn off cut borders?',
        a: 'Yes. Uncheck "Draw thin cut border around each photo" before creating the sheet.',
      },
    ],
  },
  {
    slug: 'background-white',
    name: 'White Background Maker',
    category: 'exam',
    desc: 'Replace a plain background with white using color picking (plain backgrounds only).',
    accept: 'image/*',
    multiple: false,
    actionLabel: 'Make Background White',
    keywords: ['background', 'white', 'plain', 'photo', 'remove'],
    built: true,
    intro:
      'Pick a plain solid-colored background behind your portrait and replace it with clean white. You can also cap the output JPEG under a Max KB limit, all inside your browser.',
    mistakes: [
      'Using this tool on busy outdoor or patterned backgrounds — it is built for plain backgrounds only.',
      'Setting tolerance too high, which can turn light skin tones or white shirts pure white.',
      'Clicking on your hair or clothing instead of the plain background area.',
    ],
    howTo: [
      'Choose or drop a photo with a plain solid-colored background (up to 25 MB).',
      'Click or tap the background in the preview to pick its color, then adjust the tolerance slider.',
      'Click Make Background White and download the JPEG.',
    ],
    faqs: [
      {
        q: 'Does this work on busy or outdoor backgrounds?',
        a: 'No. This tool is designed for plain backgrounds only. Busy backgrounds or colors matching your clothes may also be replaced.',
      },
      {
        q: 'Are my photos uploaded to a server?',
        a: 'No. Color picking and background replacement run locally in your browser.',
      },
      {
        q: 'What if part of my face or shirt turns white?',
        a: 'Lower the tolerance slider and click directly on the background area near the edge.',
      },
    ],
  },
  {
    slug: 'signature-cleaner',
    name: 'Signature Cleaner',
    category: 'exam',
    desc: 'Make paper background bright white and ink strokes darker and clearer.',
    accept: 'image/*',
    multiple: false,
    actionLabel: 'Clean Signature',
    keywords: ['signature', 'clean', 'contrast', 'ink', 'paper'],
    built: true,
    intro:
      'Remove gray phone shadows from scanned or photographed signatures by whitening the paper background and darkening the ink strokes. Everything runs locally in your browser.',
    mistakes: [
      'Setting the paper whiteness threshold too low, which erases faint ink strokes.',
      'Setting the threshold too high on a shadowed photo, leaving gray patches on the paper.',
      'Forgetting to resize the cleaned PNG afterwards if your form requires a specific pixel size and KB range.',
    ],
    howTo: [
      'Choose or drop a photo or scan of your signature (up to 25 MB).',
      'Adjust the paper whiteness threshold, ink darkness boost, and ink style if needed.',
      'Click Clean Signature and download the crisp PNG.',
    ],
    faqs: [
      {
        q: 'Are my signature images uploaded anywhere?',
        a: 'No. All paper whitening and ink darkening run locally in your browser.',
      },
      {
        q: 'What if the paper still looks slightly gray?',
        a: 'Lower the paper whiteness threshold (for example from 185 to 160) and run it again.',
      },
      {
        q: 'Can I resize the cleaned signature afterwards?',
        a: 'Yes. Download the cleaned PNG and open Signature Resize to crop and set exact pixel and KB limits.',
      },
    ],
  },
  {
    slug: 'declaration-resize',
    name: 'Handwritten Declaration Resize',
    category: 'exam',
    desc: 'Crop and resize a handwritten declaration to chosen dimensions and KB.',
    accept: 'image/*',
    multiple: false,
    actionLabel: 'Resize Declaration',
    keywords: ['declaration', 'handwritten', 'ibps', 'sbi', 'kb'],
    built: true,
    intro:
      'Crop your handwritten declaration image and size it to your chosen pixel dimensions and KB range in your browser. Nothing is uploaded to any server.',
    mistakes: [
      'Writing the declaration in all capital letters when the form asks for normal running handwriting.',
      'Cropping too tightly so the first or last words on a line are cut off.',
      'Taking a photo at an angle or in poor light, making the handwriting blurry after resizing.',
    ],
    howTo: [
      'Choose or drop a photo or scan of your handwritten declaration (up to 25 MB).',
      'Drag and zoom inside the crop box so all lines of text are clearly framed.',
      'Adjust Width, Height, Min KB, and Max KB if needed, then click Resize Declaration.',
    ],
    faqs: [
      {
        q: 'Are my declaration images uploaded to a server?',
        a: 'No. Cropping and KB compression run locally in your browser.',
      },
      {
        q: 'What dimensions and KB should I use?',
        a: 'Common presets are provided, and all fields are editable. Always check your exam notification for exact requirements.',
      },
      {
        q: 'What if the output is below Min KB?',
        a: 'A standard JPEG comment segment is added so the final file meets the minimum KB requirement.',
      },
    ],
  },

  // Image (12)
  {
    slug: 'compress-image',
    name: 'Compress Image',
    category: 'image',
    desc: 'Reduce JPG, PNG, or WebP file size with a quality or KB target.',
    accept: 'image/*',
    multiple: true,
    actionLabel: 'Compress Image',
    keywords: ['compress', 'reduce', 'kb', 'mb', 'optimize', 'image'],
    built: true,
    howTo: [
      'Choose or drop one or more images (up to 25 MB each).',
      'Pick Quality mode or Max KB target mode and select JPG or WebP output.',
      'Click Compress Image and download your smaller file.',
    ],
    faqs: [
      {
        q: 'Are my images uploaded anywhere?',
        a: 'No. Image compression runs locally in your browser.',
      },
      {
        q: 'Can I compress to an exact KB limit?',
        a: 'Yes. Switch Compression mode to "Under Max KB target" and enter your Max KB.',
      },
      {
        q: 'Can I compress multiple images at once?',
        a: 'Yes. Drop or select multiple images and download each compressed file.',
      },
    ],
  },
  {
    slug: 'resize-image',
    name: 'Resize Image',
    category: 'image',
    desc: 'Change image width and height in pixels or percentage.',
    accept: 'image/*',
    multiple: true,
    actionLabel: 'Resize Image',
    keywords: ['resize', 'dimensions', 'pixels', 'scale'],
    built: true,
    howTo: [
      'Choose or drop one or more images (up to 25 MB each).',
      'Enter target Width and Height in pixels (or set Height to 0 to keep aspect ratio), or switch to Percentage.',
      'Click Resize Image and download the resized file.',
    ],
    faqs: [
      {
        q: 'Are my images uploaded anywhere?',
        a: 'No. Resizing runs locally in your browser.',
      },
      {
        q: 'How do I keep the original aspect ratio?',
        a: 'Leave Height at 0 in pixel mode (or use Percentage mode) to scale proportionally.',
      },
      {
        q: 'Can I resize multiple images at once?',
        a: 'Yes. Select multiple images and download each resized output.',
      },
    ],
  },
  {
    slug: 'crop-image',
    name: 'Crop Image',
    category: 'image',
    desc: 'Crop an image freely or to standard aspect ratios.',
    accept: 'image/*',
    multiple: false,
    actionLabel: 'Crop Image',
    keywords: ['crop', 'trim', 'aspect', 'ratio'],
    built: true,
    howTo: [
      'Choose or drop an image (up to 25 MB).',
      'Pick an aspect ratio, then drag and zoom to frame your crop.',
      'Click Crop Image and download the cropped file.',
    ],
    faqs: [
      {
        q: 'Are my images uploaded anywhere?',
        a: 'No. Cropping runs locally in your browser.',
      },
      {
        q: 'Can I zoom and pan the crop area?',
        a: 'Yes. Drag with mouse or touch, or use arrow keys and +/- to position and zoom.',
      },
      {
        q: 'Which output formats are available?',
        a: 'You can export the cropped image as JPG, PNG, or WebP.',
      },
    ],
  },
  {
    slug: 'rotate-image',
    name: 'Rotate Image',
    category: 'image',
    desc: 'Rotate images by 90°, 180°, 270°, or a custom angle.',
    accept: 'image/*',
    multiple: true,
    actionLabel: 'Rotate Image',
    keywords: ['rotate', 'turn', 'orientation', 'angle'],
    built: true,
    howTo: [
      'Choose or drop one or more images (up to 25 MB each).',
      'Pick 90°, 180°, 270°, or a custom angle.',
      'Click Rotate Image and download the rotated file.',
    ],
    faqs: [
      {
        q: 'Are my images uploaded anywhere?',
        a: 'No. Image rotation runs locally in your browser.',
      },
      {
        q: 'Can I rotate multiple images at once?',
        a: 'Yes. Select multiple images and download each rotated file.',
      },
      {
        q: 'Which output formats are supported?',
        a: 'You can save rotated images as JPG, PNG, or WebP.',
      },
    ],
  },
  {
    slug: 'flip-image',
    name: 'Flip Image',
    category: 'image',
    desc: 'Mirror an image horizontally or vertically.',
    accept: 'image/*',
    multiple: true,
    actionLabel: 'Flip Image',
    keywords: ['flip', 'mirror', 'horizontal', 'vertical'],
    built: true,
    howTo: [
      'Choose or drop one or more images (up to 25 MB each).',
      'Select Horizontal, Vertical, or Both, and pick your output format.',
      'Click Flip Image and download the mirrored file.',
    ],
    faqs: [
      {
        q: 'Are my images uploaded anywhere?',
        a: 'No. Flipping runs locally in your browser.',
      },
      {
        q: 'Does flipping reduce image quality?',
        a: 'Choose PNG for lossless output, or JPG/WebP for smaller file sizes.',
      },
      {
        q: 'Can I flip multiple images at once?',
        a: 'Yes. Select multiple images and download each flipped file.',
      },
    ],
  },
  {
    slug: 'jpg-to-png',
    name: 'JPG to PNG',
    category: 'image',
    desc: 'Convert JPG/JPEG photos to lossless PNG images.',
    accept: '.jpg,.jpeg,image/jpeg',
    multiple: true,
    actionLabel: 'Convert to PNG',
    keywords: ['jpg', 'jpeg', 'png', 'convert'],
    built: true,
    howTo: [
      'Choose or drop one or more JPG/JPEG files (up to 25 MB each).',
      'Click Convert to PNG.',
      'Download your converted PNG image(s).',
    ],
    faqs: [
      {
        q: 'Are my images uploaded anywhere?',
        a: 'No. Conversion runs locally in your browser.',
      },
      {
        q: 'Why is the PNG file larger than the JPG?',
        a: 'PNG uses lossless compression, so it preserves every pixel without JPEG artifacts, which usually makes files larger.',
      },
      {
        q: 'Can I convert multiple JPG files at once?',
        a: 'Yes. Select multiple files and download each converted PNG.',
      },
    ],
  },
  {
    slug: 'png-to-jpg',
    name: 'PNG to JPG',
    category: 'image',
    desc: 'Convert PNG images to smaller JPG files with a white background.',
    accept: '.png,image/png',
    multiple: true,
    actionLabel: 'Convert to JPG',
    keywords: ['png', 'jpg', 'jpeg', 'convert'],
    built: true,
    howTo: [
      'Choose or drop one or more PNG files (up to 25 MB each).',
      'Adjust JPEG quality if needed.',
      'Click Convert to JPG and download your JPG image(s).',
    ],
    faqs: [
      {
        q: 'Are my images uploaded anywhere?',
        a: 'No. Conversion runs locally in your browser.',
      },
      {
        q: 'What happens to transparent areas in my PNG?',
        a: 'Transparent pixels are filled with a clean white background because JPG does not support transparency.',
      },
      {
        q: 'Can I convert multiple PNG files at once?',
        a: 'Yes. Select multiple files and download each converted JPG.',
      },
    ],
  },
  {
    slug: 'webp-converter',
    name: 'WebP Converter',
    category: 'image',
    desc: 'Convert between WebP, JPG, and PNG formats.',
    accept: 'image/*',
    multiple: true,
    actionLabel: 'Convert Image',
    keywords: ['webp', 'jpg', 'png', 'convert'],
    built: true,
    howTo: [
      'Choose or drop one or more WebP, JPG, or PNG images (up to 25 MB each).',
      'Pick the target format (WebP, JPG, or PNG) and quality.',
      'Click Convert Image and download your converted file(s).',
    ],
    faqs: [
      {
        q: 'Are my images uploaded anywhere?',
        a: 'No. Conversion runs locally in your browser.',
      },
      {
        q: 'Can I convert WebP images to JPG or PNG for exam forms?',
        a: 'Yes. Select JPG or PNG as the target format and download the converted image.',
      },
      {
        q: 'Can I convert multiple images at once?',
        a: 'Yes. Select multiple files and download each converted output.',
      },
    ],
  },
  {
    slug: 'image-to-grayscale',
    name: 'Image to Grayscale',
    category: 'image',
    desc: 'Convert color images to clean black-and-white grayscale.',
    accept: 'image/*',
    multiple: true,
    actionLabel: 'Convert to Grayscale',
    keywords: ['grayscale', 'black and white', 'bw', 'monochrome'],
    built: true,
    howTo: [
      'Choose or drop one or more images (up to 25 MB each).',
      'Keep the original format or choose JPG, PNG, or WebP.',
      'Click Convert to Grayscale and download your black-and-white image(s).',
    ],
    faqs: [
      {
        q: 'Are my images uploaded anywhere?',
        a: 'No. Grayscale conversion runs locally in your browser.',
      },
      {
        q: 'Can I convert multiple images at once?',
        a: 'Yes. Select multiple images and download each grayscale output.',
      },
      {
        q: 'Does it preserve my original file format?',
        a: 'Yes, by default it keeps PNG/WebP/JPG, or you can pick a specific output format.',
      },
    ],
  },
  {
    slug: 'watermark-image',
    name: 'Watermark Image',
    category: 'image',
    desc: 'Add custom text watermark with adjustable opacity and position.',
    accept: 'image/*',
    multiple: true,
    actionLabel: 'Add Watermark',
    keywords: ['watermark', 'text', 'stamp', 'protect'],
    built: true,
    howTo: [
      'Choose or drop one or more images (up to 25 MB each).',
      'Enter watermark text, choose position and opacity.',
      'Click Add Watermark and download your watermarked image(s).',
    ],
    faqs: [
      {
        q: 'Are my images uploaded anywhere?',
        a: 'No. Watermarking runs locally in your browser.',
      },
      {
        q: 'Can I watermark multiple images at once?',
        a: 'Yes. Select multiple images and download each watermarked file.',
      },
      {
        q: 'Can I adjust how dark or faint the watermark looks?',
        a: 'Yes. Set Opacity anywhere from 10% to 90%.',
      },
    ],
  },
  {
    slug: 'merge-images',
    name: 'Merge Images',
    category: 'image',
    desc: 'Combine multiple images vertically or horizontally into one.',
    accept: 'image/*',
    multiple: true,
    minFiles: 2,
    actionLabel: 'Merge Images',
    keywords: ['merge', 'stitch', 'combine', 'collage'],
    built: true,
    howTo: [
      'Choose or drop two or more images (up to 25 MB each).',
      'Use Up/Down buttons to set the order, and pick Vertical or Horizontal layout.',
      'Click Merge Images and download the combined image.',
    ],
    faqs: [
      {
        q: 'Are my images uploaded anywhere?',
        a: 'No. Merging runs locally in your browser.',
      },
      {
        q: 'Can I add spacing between the images?',
        a: 'Yes. Set "Gap between images (px)" to any value from 0 to 200.',
      },
      {
        q: 'Can I reorder images before merging?',
        a: 'Yes. Use the Up and Down buttons next to each image in the file list.',
      },
    ],
  },
  {
    slug: 'image-to-text',
    name: 'Image to Text (OCR)',
    category: 'image',
    desc: 'Extract English and Hindi text from images in your browser.',
    accept: 'image/*',
    multiple: false,
    actionLabel: 'Extract Text',
    keywords: ['ocr', 'text', 'extract', 'hindi', 'english', 'tesseract'],
    built: true,
    howTo: [
      'Choose or drop an image containing printed text (up to 25 MB).',
      'Select English, Hindi, or English + Hindi.',
      'Click Extract Text to copy or download the recognized text.',
    ],
    faqs: [
      {
        q: 'Are my images uploaded anywhere?',
        a: 'No. OCR runs locally in your browser using Tesseract.js. Your image never leaves your device.',
      },
      {
        q: 'Does it support Hindi text?',
        a: 'Yes. Choose Hindi or English + Hindi in the language dropdown.',
      },
      {
        q: 'Why does the first run take a few seconds?',
        a: 'The OCR engine loads only on this page and downloads the selected language data once.',
      },
    ],
  },

  // PDF (18)
  {
    slug: 'merge-pdf',
    name: 'Merge PDF',
    category: 'pdf',
    desc: 'Combine multiple PDF files into one document in your chosen order.',
    accept: '.pdf,application/pdf',
    multiple: true,
    minFiles: 2,
    actionLabel: 'Merge PDFs',
    keywords: ['merge', 'combine', 'join', 'pdf'],
    popular: true,
    built: true,
    howTo: [
      'Select or drop two or more PDF files (up to 25 MB each).',
      'Use the Up and Down buttons to arrange files in the exact order you want.',
      'Click Merge PDFs and download your combined document.',
    ],
    faqs: [
      {
        q: 'Are my PDF files uploaded to a server?',
        a: 'No. Merging runs completely inside your browser using local JavaScript. Your files never leave your device.',
      },
      {
        q: 'Can I merge password-protected PDFs?',
        a: 'Encrypted PDFs cannot be merged directly. Unlock them first with Unlock PDF, then merge the unlocked files.',
      },
      {
        q: 'Is there a limit on file size or number of pages?',
        a: 'Each file can be up to 25 MB so your browser stays fast and responsive, even on mobile devices.',
      },
    ],
  },
  {
    slug: 'split-pdf',
    name: 'Split PDF',
    category: 'pdf',
    desc: 'Split a PDF into separate pages or custom page ranges.',
    accept: '.pdf,application/pdf',
    multiple: false,
    actionLabel: 'Split PDF',
    keywords: ['split', 'divide', 'pages', 'range', 'pdf'],
    built: true,
    howTo: [
      'Choose or drop a PDF file (up to 25 MB).',
      'Select whether to split every page into a ZIP or extract a custom page range.',
      'Click Split PDF and download the result.',
    ],
    faqs: [
      {
        q: 'Are my PDF files uploaded anywhere?',
        a: 'No. Splitting runs locally in your browser. Your PDF never leaves your device.',
      },
      {
        q: 'How do I specify a page range?',
        a: 'Use commas and hyphens, such as "1-3, 5", to extract specific pages.',
      },
      {
        q: 'What if my PDF has a password?',
        a: 'Unlock it first using Unlock PDF, then split the unlocked file.',
      },
    ],
  },
  {
    slug: 'compress-pdf',
    name: 'Compress PDF',
    category: 'pdf',
    desc: 'Reduce PDF file size using lossless cleanup or smaller-file rendering.',
    accept: '.pdf,application/pdf',
    multiple: false,
    actionLabel: 'Compress PDF',
    keywords: ['compress', 'reduce', 'size', 'kb', 'mb', 'pdf'],
    popular: true,
    built: true,
    howTo: [
      'Choose or drop a PDF file (up to 25 MB).',
      'Pick Lossless (keeps text selectable) or Smaller file (renders pages as JPEG; text becomes unselectable).',
      'Click Compress PDF and download the smaller file.',
    ],
    faqs: [
      {
        q: 'What is the difference between Lossless and Smaller file?',
        a: 'Lossless keeps text selectable and sharp by cleaning PDF structure. Smaller file renders each page as a JPEG image for maximum size reduction, which makes text unselectable.',
      },
      {
        q: 'Are my PDFs uploaded to a server?',
        a: 'No. Compression runs completely in your browser.',
      },
      {
        q: 'Can I compress a password-protected PDF?',
        a: 'Unlock it first using Unlock PDF, then compress the unlocked file.',
      },
    ],
  },
  {
    slug: 'image-to-pdf',
    name: 'Image to PDF',
    category: 'pdf',
    desc: 'Convert JPG or PNG scans and certificates into a single PDF.',
    accept: 'image/*',
    multiple: true,
    actionLabel: 'Create PDF',
    keywords: ['image', 'jpg', 'png', 'pdf', 'scan', 'certificate'],
    popular: true,
    built: true,
    howTo: [
      'Choose or drop one or more JPG, PNG, or WebP images (up to 25 MB each).',
      'Use Up and Down buttons to set the page order, and choose A4, Letter, or Exact size.',
      'Click Create PDF and download your combined document.',
    ],
    faqs: [
      {
        q: 'Are my scans or certificates uploaded anywhere?',
        a: 'No. Your images are converted into a PDF directly inside your browser.',
      },
      {
        q: 'Can I reorder images before creating the PDF?',
        a: 'Yes. Use the Up and Down buttons next to each image in the file list.',
      },
      {
        q: 'Which image formats are supported?',
        a: 'JPG, PNG, WebP, and any other image format your browser can open.',
      },
    ],
  },
  {
    slug: 'pdf-to-image',
    name: 'PDF to Image',
    category: 'pdf',
    desc: 'Export PDF pages as JPG or PNG images.',
    accept: '.pdf,application/pdf',
    multiple: false,
    actionLabel: 'Convert to Images',
    keywords: ['pdf', 'jpg', 'png', 'image', 'render'],
    built: true,
    howTo: [
      'Choose or drop a PDF file (up to 25 MB).',
      'Pick JPG or PNG format and choose the render scale.',
      'Click Convert to Images and download the image or ZIP archive.',
    ],
    faqs: [
      {
        q: 'Are my PDFs uploaded anywhere?',
        a: 'No. Every page is rendered locally in your browser.',
      },
      {
        q: 'What happens if my PDF has multiple pages?',
        a: 'Single-page PDFs download directly as JPG/PNG; multi-page PDFs are bundled into a single ZIP file.',
      },
      {
        q: 'Can I convert a password-protected PDF?',
        a: 'Unlock it first with Unlock PDF, then convert the unlocked file.',
      },
    ],
  },
  {
    slug: 'unlock-pdf',
    name: 'Unlock PDF',
    category: 'pdf',
    desc: 'Remove the password from a PDF you own.',
    accept: '.pdf,application/pdf',
    multiple: false,
    actionLabel: 'Unlock PDF',
    keywords: ['unlock', 'password', 'decrypt', 'remove'],
    popular: true,
    built: true,
    howTo: [
      'Choose or drop your password-protected PDF file (up to 25 MB).',
      'Type the PDF password and check the confirmation box.',
      'Click Unlock PDF and download the unlocked PDF.',
    ],
    faqs: [
      {
        q: 'Is my PDF or password sent to a server?',
        a: 'No. Decryption runs locally in a Web Worker inside your browser using qpdf-wasm. Neither your file nor your password leaves your device, and the password is never stored.',
      },
      {
        q: 'Can this tool recover a forgotten password?',
        a: 'No. You must enter the correct password for the PDF. This tool does not guess or brute-force passwords.',
      },
      {
        q: 'What if I enter the wrong password?',
        a: 'You will see a clear message asking you to check the password and try again.',
      },
    ],
  },
  {
    slug: 'protect-pdf',
    name: 'Protect PDF',
    category: 'pdf',
    desc: 'Encrypt a PDF with a password before sharing or storing.',
    accept: '.pdf,application/pdf',
    multiple: false,
    actionLabel: 'Protect PDF',
    keywords: ['protect', 'password', 'encrypt', 'lock'],
    built: true,
    howTo: [
      'Choose or drop a PDF file (up to 25 MB).',
      'Enter and confirm the password you want to set.',
      'Click Protect PDF and download the encrypted document.',
    ],
    faqs: [
      {
        q: 'Are my PDF or password sent to a server?',
        a: 'No. Encryption runs locally in a Web Worker in your browser using qpdf-wasm, and passwords are never stored.',
      },
      {
        q: 'What encryption level is used?',
        a: 'It uses 256-bit AES encryption so the PDF opens in modern PDF viewers and browsers.',
      },
      {
        q: 'Can I protect a PDF that already has a password?',
        a: 'Unlock it first using Unlock PDF, then set a new password with Protect PDF.',
      },
    ],
  },
  {
    slug: 'rotate-pdf',
    name: 'Rotate PDF',
    category: 'pdf',
    desc: 'Rotate all or selected PDF pages by 90°, 180°, or 270°.',
    accept: '.pdf,application/pdf',
    multiple: false,
    actionLabel: 'Rotate PDF',
    keywords: ['rotate', 'turn', 'orientation', 'pdf'],
    built: true,
    howTo: [
      'Choose or drop a PDF file (up to 25 MB).',
      'Select the rotation angle and optionally enter specific pages (or leave blank for all).',
      'Click Rotate PDF and download the updated document.',
    ],
    faqs: [
      {
        q: 'Are my PDFs uploaded anywhere?',
        a: 'No. Page rotation runs locally in your browser.',
      },
      {
        q: 'Can I rotate only specific pages?',
        a: 'Yes. Enter page numbers or ranges like "1, 3-5", or leave the field blank to rotate every page.',
      },
      {
        q: 'What if my PDF is password-protected?',
        a: 'Unlock it first using Unlock PDF, then rotate the unlocked file.',
      },
    ],
  },
  {
    slug: 'reorder-pages',
    name: 'Reorder PDF Pages',
    category: 'pdf',
    desc: 'Rearrange the page order of a PDF document.',
    accept: '.pdf,application/pdf',
    multiple: false,
    actionLabel: 'Reorder Pages',
    keywords: ['reorder', 'arrange', 'sort', 'pages', 'pdf'],
    built: true,
    howTo: [
      'Choose or drop a PDF file (up to 25 MB).',
      'Enter the new page order (e.g. "3, 1, 2") or leave blank to reverse all pages.',
      'Click Reorder Pages and download the updated PDF.',
    ],
    faqs: [
      {
        q: 'Are my PDFs uploaded anywhere?',
        a: 'No. Page reordering runs locally in your browser.',
      },
      {
        q: 'Can I reverse all pages quickly?',
        a: 'Yes. Leave the page order field blank and click Reorder Pages.',
      },
      {
        q: 'What if my PDF is password-protected?',
        a: 'Unlock it first using Unlock PDF, then reorder the unlocked file.',
      },
    ],
  },
  {
    slug: 'delete-pages',
    name: 'Delete PDF Pages',
    category: 'pdf',
    desc: 'Remove unwanted pages from a PDF file.',
    accept: '.pdf,application/pdf',
    multiple: false,
    actionLabel: 'Delete Pages',
    keywords: ['delete', 'remove', 'pages', 'pdf'],
    built: true,
    howTo: [
      'Choose or drop a PDF file (up to 25 MB).',
      'Enter the page numbers or ranges to remove (e.g. "2" or "1-2, 4").',
      'Click Delete Pages and download the updated PDF.',
    ],
    faqs: [
      {
        q: 'Are my PDFs uploaded anywhere?',
        a: 'No. Page deletion runs locally in your browser.',
      },
      {
        q: 'Can I delete multiple ranges at once?',
        a: 'Yes. Separate page numbers or ranges with commas, like "1, 3-5".',
      },
      {
        q: 'What if my PDF is password-protected?',
        a: 'Unlock it first using Unlock PDF, then delete pages from the unlocked file.',
      },
    ],
  },
  {
    slug: 'extract-pages',
    name: 'Extract PDF Pages',
    category: 'pdf',
    desc: 'Save only selected pages from a PDF as a new file.',
    accept: '.pdf,application/pdf',
    multiple: false,
    actionLabel: 'Extract Pages',
    keywords: ['extract', 'select', 'pages', 'pdf'],
    built: true,
    howTo: [
      'Choose or drop a PDF file (up to 25 MB).',
      'Enter the page numbers or ranges you want to keep (e.g. "1, 3" or "1-2").',
      'Click Extract Pages and download the new PDF.',
    ],
    faqs: [
      {
        q: 'Are my PDFs uploaded anywhere?',
        a: 'No. Page extraction runs locally in your browser.',
      },
      {
        q: 'Does extracting pages modify my original PDF?',
        a: 'No. Your original file is untouched; a new PDF with only the selected pages is created.',
      },
      {
        q: 'What if my PDF is password-protected?',
        a: 'Unlock it first using Unlock PDF, then extract pages from the unlocked file.',
      },
    ],
  },
  {
    slug: 'watermark-pdf',
    name: 'Watermark PDF',
    category: 'pdf',
    desc: 'Stamp custom text across every page of a PDF.',
    accept: '.pdf,application/pdf',
    multiple: false,
    actionLabel: 'Add Watermark',
    keywords: ['watermark', 'text', 'stamp', 'pdf'],
    built: true,
    howTo: [
      'Choose or drop a PDF file (up to 25 MB).',
      'Type your watermark text and adjust opacity or font size.',
      'Click Add Watermark and download the watermarked PDF.',
    ],
    faqs: [
      {
        q: 'Are my PDFs uploaded anywhere?',
        a: 'No. Watermarking runs locally in your browser.',
      },
      {
        q: 'Does the watermark appear on every page?',
        a: 'Yes. It is stamped diagonally across the center of every page in the PDF.',
      },
      {
        q: 'What if my PDF is password-protected?',
        a: 'Unlock it first using Unlock PDF, then watermark the unlocked file.',
      },
    ],
  },
  {
    slug: 'add-page-numbers',
    name: 'Add Page Numbers to PDF',
    category: 'pdf',
    desc: 'Insert page numbers in the header or footer of a PDF.',
    accept: '.pdf,application/pdf',
    multiple: false,
    actionLabel: 'Add Page Numbers',
    keywords: ['page numbers', 'number', 'footer', 'pdf'],
    built: true,
    howTo: [
      'Choose or drop a PDF file (up to 25 MB).',
      'Pick the position, number format, and starting page number.',
      'Click Add Page Numbers and download the updated PDF.',
    ],
    faqs: [
      {
        q: 'Are my PDFs uploaded anywhere?',
        a: 'No. Page numbers are added locally in your browser.',
      },
      {
        q: 'Can I start numbering from a number other than 1?',
        a: 'Yes. Change "Start numbering at" to any positive number.',
      },
      {
        q: 'What if my PDF is password-protected?',
        a: 'Unlock it first using Unlock PDF, then add page numbers to the unlocked file.',
      },
    ],
  },
  {
    slug: 'sign-pdf',
    name: 'Sign PDF',
    category: 'pdf',
    desc: 'Place a drawn or uploaded signature onto a PDF page.',
    accept: '.pdf,application/pdf',
    multiple: false,
    actionLabel: 'Sign PDF',
    keywords: ['sign', 'signature', 'pdf'],
    built: true,
    howTo: [
      'Choose or drop a PDF file (up to 25 MB).',
      'Draw your signature on the pad or upload a signature image, then pick the page and position.',
      'Click Sign PDF and download the signed document.',
    ],
    faqs: [
      {
        q: 'Are my PDF and signature uploaded anywhere?',
        a: 'No. Your signature is drawn and embedded into the PDF locally in your browser.',
      },
      {
        q: 'Can I upload an existing signature image instead of drawing?',
        a: 'Yes. Switch to "Upload signature image" and select any PNG or JPG image.',
      },
      {
        q: 'What if my PDF is password-protected?',
        a: 'Unlock it first using Unlock PDF, then sign the unlocked file.',
      },
    ],
  },
  {
    slug: 'pdf-to-text',
    name: 'PDF to Text',
    category: 'pdf',
    desc: 'Extract selectable text from a PDF document.',
    accept: '.pdf,application/pdf',
    multiple: false,
    actionLabel: 'Extract Text',
    keywords: ['text', 'extract', 'copy', 'pdf'],
    built: true,
    howTo: [
      'Choose or drop a PDF file (up to 25 MB).',
      'Choose whether to include page header dividers.',
      'Click Extract Text and download the .txt file.',
    ],
    faqs: [
      {
        q: 'Are my PDFs uploaded anywhere?',
        a: 'No. Text extraction runs locally in your browser using pdf.js.',
      },
      {
        q: 'Does this work on scanned image PDFs?',
        a: 'Only PDFs with selectable text can be extracted here. For scanned images, use Image to Text (OCR).',
      },
      {
        q: 'What if my PDF is password-protected?',
        a: 'Unlock it first using Unlock PDF, then extract text from the unlocked file.',
      },
    ],
  },
  {
    slug: 'grayscale-pdf',
    name: 'Grayscale PDF',
    category: 'pdf',
    desc: 'Convert color PDF pages to black-and-white grayscale.',
    accept: '.pdf,application/pdf',
    multiple: false,
    actionLabel: 'Convert to Grayscale',
    keywords: ['grayscale', 'black and white', 'print', 'pdf'],
    built: true,
    howTo: [
      'Choose or drop a PDF file (up to 25 MB).',
      'Adjust render quality scale if needed.',
      'Click Convert to Grayscale and download the black-and-white PDF.',
    ],
    faqs: [
      {
        q: 'Are my PDFs uploaded anywhere?',
        a: 'No. Grayscale conversion runs locally in your browser.',
      },
      {
        q: 'Will text remain selectable?',
        a: 'Each page is converted to a grayscale image for consistent black-and-white printing, so text becomes unselectable.',
      },
      {
        q: 'What if my PDF is password-protected?',
        a: 'Unlock it first using Unlock PDF, then convert the unlocked file.',
      },
    ],
  },
  {
    slug: 'edit-pdf-metadata',
    name: 'Edit PDF Metadata',
    category: 'pdf',
    desc: 'View or update PDF title, author, subject, and keywords.',
    accept: '.pdf,application/pdf',
    multiple: false,
    actionLabel: 'Save Metadata',
    keywords: ['metadata', 'title', 'author', 'properties', 'pdf'],
    built: true,
    howTo: [
      'Choose or drop a PDF file (up to 25 MB) to load its current metadata.',
      'Edit Title, Author, Subject, or Keywords as needed.',
      'Click Save Metadata and download the updated PDF.',
    ],
    faqs: [
      {
        q: 'Are my PDFs uploaded anywhere?',
        a: 'No. Metadata is read and updated locally in your browser.',
      },
      {
        q: 'Can I clear existing metadata fields?',
        a: 'Yes. Clear any field and click Save Metadata to remove that property.',
      },
      {
        q: 'What if my PDF is password-protected?',
        a: 'Unlock it first using Unlock PDF, then edit metadata on the unlocked file.',
      },
    ],
  },
  {
    slug: 'repair-pdf',
    name: 'Repair PDF',
    category: 'pdf',
    desc: 'Rebuild cross-reference tables of a damaged PDF file.',
    accept: '.pdf,application/pdf',
    multiple: false,
    actionLabel: 'Repair PDF',
    keywords: ['repair', 'fix', 'corrupt', 'qpdf', 'pdf'],
    built: true,
    howTo: [
      'Choose or drop a damaged or hard-to-open PDF file (up to 25 MB).',
      'Click Repair PDF to rebuild its cross-reference table in your browser.',
      'Download the repaired PDF and open it normally.',
    ],
    faqs: [
      {
        q: 'Are my PDFs uploaded anywhere?',
        a: 'No. Repair runs locally in a Web Worker in your browser using qpdf-wasm.',
      },
      {
        q: 'What types of PDF issues can this fix?',
        a: 'It can recover PDFs with broken cross-reference (xref) tables, missing EOF markers, or minor stream syntax errors.',
      },
      {
        q: 'Can it repair a password-protected PDF?',
        a: 'Unlock it first using Unlock PDF, then run Repair PDF on the unlocked file.',
      },
    ],
  },

  // Utilities (4)
  {
    slug: 'age-calculator',
    name: 'Exam Age Calculator',
    category: 'utilities',
    desc: 'Calculate exact age in years, months, and days on a chosen cut-off date.',
    accept: '',
    multiple: false,
    actionLabel: 'Calculate Age',
    keywords: ['age', 'dob', 'cut-off', 'eligibility', 'calculator'],
    popular: true,
    built: true,
    howTo: [
      'Select your Date of birth.',
      'Select the cut-off date from your exam notification.',
      'Click Calculate Age to see your exact years, months, and days.',
    ],
    faqs: [
      {
        q: 'Is my date of birth stored anywhere?',
        a: 'No. The calculation runs locally in your browser.',
      },
      {
        q: 'Does it handle leap years and varying month lengths?',
        a: 'Yes. It uses exact calendar month lengths for the chosen cut-off date.',
      },
      {
        q: 'Which cut-off date should I enter?',
        a: 'Check your exam notification for the exact "age as on" cut-off date.',
      },
    ],
  },
  {
    slug: 'percentage-cgpa-calculator',
    name: 'Percentage & CGPA Calculator',
    category: 'utilities',
    desc: 'Convert CGPA to percentage using your university multiplier.',
    accept: '',
    multiple: false,
    actionLabel: 'Calculate',
    keywords: ['cgpa', 'percentage', 'marks', 'multiplier', 'calculator'],
    built: true,
    howTo: [
      'Choose CGPA to Percentage or Percentage to CGPA.',
      'Enter your score and your university formula multiplier (for example 9.5 or 10).',
      'Click Calculate to view the converted value.',
    ],
    faqs: [
      {
        q: 'Which multiplier should I use?',
        a: 'Many boards and universities use 9.5 or 10, while some have a custom formula. Always check your marksheet or exam notification.',
      },
      {
        q: 'Is my academic data saved anywhere?',
        a: 'No. Everything is calculated locally in your browser.',
      },
      {
        q: 'Can I convert percentage back to CGPA?',
        a: 'Yes. Switch Conversion to "Percentage to CGPA".',
      },
    ],
  },
  {
    slug: 'word-counter',
    name: 'Word & Character Counter',
    category: 'utilities',
    desc: 'Count words, characters, sentences, and lines for form limits.',
    accept: '',
    multiple: false,
    actionLabel: 'Count Words',
    keywords: ['word', 'character', 'count', 'essay', 'limit'],
    built: true,
    howTo: [
      'Type or paste your text into the box.',
      'View live counts for words, characters (with and without spaces), sentences, and lines.',
      'Use Copy Text when ready to paste into your application form.',
    ],
    faqs: [
      {
        q: 'Is my text uploaded or saved anywhere?',
        a: 'No. Counting happens instantaneously in your browser.',
      },
      {
        q: 'Does it count characters with and without spaces?',
        a: 'Yes, both counts are shown side by side.',
      },
      {
        q: 'Does it work offline?',
        a: 'Yes, no internet connection is needed once the page is loaded.',
      },
    ],
  },
  {
    slug: 'qr-generator',
    name: 'QR Code Generator',
    category: 'utilities',
    desc: 'Generate downloadable PNG or SVG QR codes offline.',
    accept: '',
    multiple: false,
    actionLabel: 'Generate QR Code',
    keywords: ['qr', 'code', 'barcode', 'generator'],
    built: true,
    howTo: [
      'Enter any URL, roll number, or text.',
      'Choose the QR size in pixels and error correction level.',
      'Click Generate QR Code and download as PNG or SVG.',
    ],
    faqs: [
      {
        q: 'Are my QR code contents sent to a server?',
        a: 'No. QR codes are generated locally in your browser and work offline.',
      },
      {
        q: 'Should I download PNG or SVG?',
        a: 'PNG is best for sharing or documents; SVG is vector-sharp at any print size.',
      },
      {
        q: 'What does error correction level mean?',
        a: 'Higher levels (Q or H) allow the QR code to still scan even if part of it is smudged or covered.',
      },
    ],
  },
];
