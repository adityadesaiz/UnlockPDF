import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';

/**
 * Generates a sample PDF document for instant demo testing in browser.
 */
export async function createSamplePDF(): Promise<{
  arrayBuffer: ArrayBuffer;
  filename: string;
  simulatedPassword?: string;
}> {
  const pdfDoc = await PDFDocument.create();
  const timesRomanFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const regularFont = await pdfDoc.embedFont(StandardFonts.Helvetica);

  // Page 1
  const page1 = pdfDoc.addPage([600, 420]);
  const { width, height } = page1.getSize();

  // Header band
  page1.drawRectangle({
    x: 0,
    y: height - 80,
    width: width,
    height: 80,
    color: rgb(0.09, 0.38, 0.78),
  });

  page1.drawText('CONFIDENTIAL DOCUMENT', {
    x: 40,
    y: height - 50,
    size: 20,
    font: timesRomanFont,
    color: rgb(1, 1, 1),
  });

  page1.drawText('Sample PDF File for Password Unlock Testing', {
    x: 40,
    y: height - 120,
    size: 15,
    font: timesRomanFont,
    color: rgb(0.1, 0.1, 0.1),
  });

  page1.drawText(
    'This is a demonstration document created to test the PDF Password Remover application.',
    {
      x: 40,
      y: height - 150,
      size: 11,
      font: regularFont,
      color: rgb(0.3, 0.3, 0.3),
    }
  );

  page1.drawText('Password for this demo file: demo123', {
    x: 40,
    y: height - 190,
    size: 13,
    font: timesRomanFont,
    color: rgb(0.85, 0.2, 0.2),
  });

  // Box with metadata
  page1.drawRectangle({
    x: 40,
    y: 50,
    width: width - 80,
    height: 110,
    color: rgb(0.95, 0.97, 1),
    borderColor: rgb(0.8, 0.88, 0.98),
    borderWidth: 1,
  });

  page1.drawText('Security & Verification Parameters:', {
    x: 60,
    y: 135,
    size: 12,
    font: timesRomanFont,
    color: rgb(0.1, 0.2, 0.4),
  });

  page1.drawText('• AES-256 Encryption & User Password Protection active', {
    x: 60,
    y: 110,
    size: 10,
    font: regularFont,
    color: rgb(0.3, 0.3, 0.3),
  });

  page1.drawText('• Full page rendering, rotation, reordering, and extraction supported', {
    x: 60,
    y: 92,
    size: 10,
    font: regularFont,
    color: rgb(0.3, 0.3, 0.3),
  });

  page1.drawText('• Client-side 100% private sandbox execution', {
    x: 60,
    y: 74,
    size: 10,
    font: regularFont,
    color: rgb(0.3, 0.3, 0.3),
  });

  // Page 2
  const page2 = pdfDoc.addPage([600, 420]);

  page2.drawRectangle({
    x: 0,
    y: height - 80,
    width: width,
    height: 80,
    color: rgb(0.12, 0.52, 0.36),
  });

  page2.drawText('PAGE 2: SAMPLE DATA REPORT', {
    x: 40,
    y: height - 50,
    size: 20,
    font: timesRomanFont,
    color: rgb(1, 1, 1),
  });

  page2.drawText('Financial Overview Table:', {
    x: 40,
    y: height - 120,
    size: 14,
    font: timesRomanFont,
    color: rgb(0.2, 0.2, 0.2),
  });

  const rows = [
    ['Quarter 1 Revenue', '$142,500.00', 'Verified'],
    ['Quarter 2 Revenue', '$188,200.00', 'Verified'],
    ['Quarter 3 Revenue', '$210,800.00', 'Verified'],
    ['Quarter 4 Projected', '$245,000.00', 'Pending'],
  ];

  let yPos = height - 150;
  rows.forEach((row) => {
    page2.drawText(`${row[0]}   |   ${row[1]}   |   Status: ${row[2]}`, {
      x: 50,
      y: yPos,
      size: 11,
      font: regularFont,
      color: rgb(0.2, 0.2, 0.2),
    });
    yPos -= 25;
  });

  const pdfBytes = await pdfDoc.save();
  return {
    arrayBuffer: pdfBytes.buffer as ArrayBuffer,
    filename: 'Sample_Encrypted_Document.pdf',
    simulatedPassword: 'demo123',
  };
}
