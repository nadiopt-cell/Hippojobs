declare module "pdfjs-dist/legacy/build/pdf.js" {
  export function getDocument(options: {
    data: Uint8Array;
    useSystemFonts?: boolean;
    isEvalSupported?: boolean;
  }): { promise: Promise<any> };
}