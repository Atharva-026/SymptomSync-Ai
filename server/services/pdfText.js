const pdfParse = require('pdf-parse');

exports.extractPdfText = async (buffer) => {
  // pdf-parse v2 exposes a PDFParse class
  if (pdfParse.PDFParse) {
    const parser = new pdfParse.PDFParse({ data: new Uint8Array(buffer) });
    try {
      const result = await parser.getText();
      return result.text || '';
    } finally {
      if (typeof parser.destroy === 'function') await parser.destroy();
    }
  }
  // pdf-parse v1 is a plain function
  const fn = typeof pdfParse === 'function' ? pdfParse : pdfParse.default;
  const result = await fn(buffer);
  return result.text || '';
};