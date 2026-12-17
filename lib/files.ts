import sharp from "sharp";
import { PDFDocument, PDFDict } from "pdf-lib";
import { HttpError } from "./security";
export async function validateFile(file: File) {
  if (!file.size || file.size > 4000000)
    throw new HttpError(413, "Choose a file under 4 MB.");
  const buf = Buffer.from(await file.arrayBuffer());
  try {
    if (
      file.type === "application/pdf" &&
      buf.subarray(0, 5).toString() === "%PDF-"
    ) {
      const pdf = await PDFDocument.load(buf, { throwOnInvalidObject: true });
      if (pdf.getPageCount() > 40 || !pdf.getPageCount()) throw Error();
      for (const [, obj] of pdf.context.enumerateIndirectObjects()) {
        const keys =
          obj instanceof PDFDict
            ? obj.toString()
            : "dict" in obj
              ? String(obj.dict)
              : "";
        if (
          /\/(?:JS|JavaScript|OpenAction|AA|Launch|EmbeddedFiles?|RichMedia|XFA|SubmitForm|ImportData)\b/i.test(
            keys,
          )
        )
          throw Error();
      }
      return { bytes: buf, ext: "pdf" };
    }
    const im = sharp(buf, { limitInputPixels: 24000000, failOn: "error" });
    const info = await im.metadata();
    if (
      !["jpeg", "png", "webp"].includes(info.format) ||
      file.type !== "image/" + info.format
    )
      throw Error();
    return {
      bytes: await im
        .rotate()
        .resize({ width: 2300, withoutEnlargement: true })
        .webp({ quality: 90 })
        .toBuffer(),
      ext: "webp",
    };
  } catch {
    throw new HttpError(
      400,
      "Choose a valid JPEG, PNG, WebP or static, unencrypted PDF (up to 40 pages).",
    );
  }
}
export const csvCell = (value: unknown) => {
  const text = String(value ?? "");
  return (
    '"' +
    (/^[\s\x00-\x1f]*[=+@-]|^[\t\r\n]/.test(text) ? "'" : "") +
    text.replaceAll('"', '""') +
    '"'
  );
};
