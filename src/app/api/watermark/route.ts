import { NextRequest, NextResponse } from 'next/server';
import { PDFDocument, rgb, degrees, StandardFonts } from 'pdf-lib';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File | null;
    const type = formData.get('type') as string;

    if (!file) {
      return NextResponse.json({ error: 'No PDF file provided.' }, { status: 400 });
    }

    if (file.type !== 'application/pdf') {
      return NextResponse.json({ error: 'File must be a PDF.' }, { status: 400 });
    }

    // Read the PDF
    const pdfBytes = await file.arrayBuffer();
    const pdfDoc = await PDFDocument.load(pdfBytes);
    const pages = pdfDoc.getPages();

    if (type === 'text') {
      const text = formData.get('text') as string;
      if (!text) {
        return NextResponse.json({ error: 'Watermark text is required.' }, { status: 400 });
      }

      const helveticaFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
      const fontSize = 60;
      
      const textWidth = helveticaFont.widthOfTextAtSize(text, fontSize);
      const textHeight = helveticaFont.heightAtSize(fontSize);

      for (const page of pages) {
        const { width, height } = page.getSize();
        
        page.drawText(text, {
          x: width / 2 - textWidth / 2,
          y: height / 2 - textHeight / 2,
          size: fontSize,
          font: helveticaFont,
          color: rgb(0.5, 0.5, 0.5),
          opacity: 0.3,
          rotate: degrees(45),
        });
      }

    } else if (type === 'image') {
      const imageFile = formData.get('image') as File | null;
      if (!imageFile) {
        return NextResponse.json({ error: 'Watermark image is required.' }, { status: 400 });
      }

      const imageBytes = await imageFile.arrayBuffer();
      let embeddedImage;

      if (imageFile.type === 'image/png') {
        embeddedImage = await pdfDoc.embedPng(imageBytes);
      } else if (imageFile.type === 'image/jpeg' || imageFile.type === 'image/jpg') {
        embeddedImage = await pdfDoc.embedJpg(imageBytes);
      } else {
        return NextResponse.json({ error: 'Unsupported image format. Use PNG or JPEG.' }, { status: 400 });
      }

      for (const page of pages) {
        const { width, height } = page.getSize();
        
        // Scale image to fit within 50% of the page width
        const maxWidth = width * 0.5;
        const scaleFactor = maxWidth / embeddedImage.width;
        
        const imgWidth = embeddedImage.width * scaleFactor;
        const imgHeight = embeddedImage.height * scaleFactor;

        page.drawImage(embeddedImage, {
          x: width / 2 - imgWidth / 2,
          y: height / 2 - imgHeight / 2,
          width: imgWidth,
          height: imgHeight,
          opacity: 0.3,
        });
      }
    } else {
      return NextResponse.json({ error: 'Invalid watermark type.' }, { status: 400 });
    }

    const modifiedPdfBytes = await pdfDoc.save();

    return new NextResponse(Buffer.from(modifiedPdfBytes), {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="watermarked_${file.name}"`,
        'Content-Length': modifiedPdfBytes.byteLength.toString(),
      },
    });

  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json({ error: 'An unexpected error occurred during processing.' }, { status: 500 });
  }
}
