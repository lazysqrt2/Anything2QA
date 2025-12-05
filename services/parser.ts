/**
 * Handles client-side text extraction.
 * Note: PDF.js is loaded via CDN in index.html to avoid complex bundler setup for this demo.
 */

declare global {
  interface Window {
    pdfjsLib: any;
  }
}

export const extractTextFromFile = async (file: File): Promise<string> => {
  const fileType = file.type;

  if (fileType === 'application/pdf') {
    return extractPdfText(file);
  } else if (
    fileType === 'text/plain' ||
    fileType === 'text/markdown' ||
    file.name.endsWith('.md') ||
    file.name.endsWith('.txt')
  ) {
    return extractPlainText(file);
  } else {
    // Fallback for PPT/Word which requires heavy libraries (jszip, etc.) not suitable for this lightweight demo.
    // In a real production app, this would use a server-side parser or heavy WASM libraries.
    throw new Error('Currently only PDF (.pdf), Text (.txt), and Markdown (.md) files are supported for browser-side parsing. For PPT/PPTX, please export as PDF first.');
  }
};

const extractPlainText = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (event) => resolve(event.target?.result as string);
    reader.onerror = (error) => reject(error);
    reader.readAsText(file);
  });
};

const extractPdfText = async (file: File): Promise<string> => {
  if (!window.pdfjsLib) {
    throw new Error('PDF library not loaded. Please refresh the page.');
  }

  // Set worker source
  window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

  const arrayBuffer = await file.arrayBuffer();
  const loadingTask = window.pdfjsLib.getDocument({ data: arrayBuffer });
  const pdf = await loadingTask.promise;

  let fullText = '';
  const numPages = pdf.numPages;

  // Limit pages to avoid huge context windows if the PDF is a book
  const maxPages = Math.min(numPages, 20); 

  for (let i = 1; i <= maxPages; i++) {
    const page = await pdf.getPage(i);
    const textContent = await page.getTextContent();
    const pageText = textContent.items.map((item: any) => item.str).join(' ');
    fullText += `--- Page ${i} ---\n${pageText}\n\n`;
  }

  if (numPages > maxPages) {
    fullText += `\n[...Truncated. Analyzed first ${maxPages} pages out of ${numPages}...]`;
  }

  return fullText;
};