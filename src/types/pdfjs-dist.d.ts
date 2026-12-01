declare module "pdfjs-dist/legacy/build/pdf.mjs" {
  export function getDocument(options: {
    data: Uint8Array;
    useSystemFonts?: boolean;
    isEvalSupported?: boolean;
    [key: string]: unknown;
  }): { promise: Promise<any> };
}