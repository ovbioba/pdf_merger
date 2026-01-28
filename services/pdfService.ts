
import { PDFDocument } from 'pdf-lib';

/**
 * Merges multiple PDF files into a single PDF document.
 * This happens entirely on the client side for maximum privacy.
 */
export const mergePdfs = async (files: File[]): Promise<Uint8Array> => {
  const mergedPdf = await PDFDocument.create();

  for (const file of files) {
    const fileArrayBuffer = await file.arrayBuffer();
    const pdf = await PDFDocument.load(fileArrayBuffer);
    const copiedPages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());
    copiedPages.forEach((page) => mergedPdf.addPage(page));
  }

  return await mergedPdf.save();
};

/**
 * Gets the page count of a PDF file.
 */
export const getPageCount = async (file: File): Promise<number> => {
  try {
    const fileArrayBuffer = await file.arrayBuffer();
    const pdf = await PDFDocument.load(fileArrayBuffer);
    return pdf.getPageCount();
  } catch (error) {
    console.error('Error reading PDF pages:', error);
    return 0;
  }
};
