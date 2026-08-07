import { NextRequest, NextResponse } from 'next/server';
import { exec } from 'child_process';
import { promisify } from 'util';
import fs from 'fs/promises';
import path from 'path';
import os from 'os';

const execAsync = promisify(exec);

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File | null;
    const level = formData.get('level') as string;

    if (!file) {
      return NextResponse.json({ error: 'No PDF file provided.' }, { status: 400 });
    }

    if (file.type !== 'application/pdf') {
      return NextResponse.json({ error: 'File must be a PDF.' }, { status: 400 });
    }

    // Determine Ghostscript settings based on level
    let pdfSettings = '/ebook'; // recommended
    if (level === 'extreme') pdfSettings = '/screen';
    if (level === 'less') pdfSettings = '/printer';

    // Create temporary files
    const tmpDir = os.tmpdir();
    const uniqueId = Math.random().toString(36).substring(2, 15);
    const inputPath = path.join(tmpDir, `input_${uniqueId}.pdf`);
    const outputPath = path.join(tmpDir, `output_${uniqueId}.pdf`);

    // Write uploaded file to disk
    const buffer = Buffer.from(await file.arrayBuffer());
    await fs.writeFile(inputPath, buffer);

    // Ghostscript command to compress PDF
    // Usually 'gs' is available in standard path, but if installed via Homebrew on Apple Silicon, it's in /opt/homebrew/bin
    const gsCmd = `PATH="/opt/homebrew/bin:/usr/local/bin:$PATH" gs -sDEVICE=pdfwrite -dCompatibilityLevel=1.4 -dPDFSETTINGS=${pdfSettings} -dNOPAUSE -dQUIET -dBATCH -sOutputFile="${outputPath}" "${inputPath}"`;

    try {
      // Execute Ghostscript with a 60-second timeout
      await execAsync(gsCmd, { timeout: 60000, maxBuffer: 1024 * 1024 * 10 });
      
      // Read the compressed file
      const compressedBuffer = await fs.readFile(outputPath);
      
      // Clean up temporary files
      await Promise.all([
        fs.unlink(inputPath).catch(() => {}),
        fs.unlink(outputPath).catch(() => {})
      ]);

      // Return the compressed PDF
      return new NextResponse(compressedBuffer, {
        headers: {
          'Content-Type': 'application/pdf',
          'Content-Disposition': `attachment; filename="compressed_${file.name}"`,
          'Content-Length': compressedBuffer.length.toString(),
        },
      });

    } catch (cmdError) {
      console.error('Ghostscript Error:', cmdError);
      
      // Clean up on error
      await Promise.all([
        fs.unlink(inputPath).catch(() => {}),
        fs.unlink(outputPath).catch(() => {})
      ]);

      if (cmdError && typeof cmdError === 'object' && 'killed' in cmdError && cmdError.killed) {
        return NextResponse.json({ error: 'Compression timed out. The PDF might be too complex or large to process.' }, { status: 408 });
      }

      return NextResponse.json({ error: 'Failed to process the PDF during compression. The file might be corrupted or protected.' }, { status: 500 });
    }

  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json({ error: 'An unexpected error occurred during compression.' }, { status: 500 });
  }
}
