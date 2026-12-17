import { copyFileSync, mkdirSync } from "node:fs";
import { createRequire } from "node:module";
const resolve = createRequire(import.meta.resolve("react-pdf"));
mkdirSync("public", { recursive: true });
copyFileSync(
  resolve.resolve("pdfjs-dist/build/pdf.worker.min.mjs"),
  "public/pdf.worker.min.mjs",
);
