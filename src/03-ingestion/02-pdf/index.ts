import { extractText } from "unpdf";

const source = "data/pdfs/handbook.pdf";

// Keep pages separate so each passage can cite its page number.
const { text } = await extractText(await Bun.file(source).bytes(), { mergePages: false });
text.forEach((content, i) =>
    console.log("Page", i + 1, source, content.trim() || "Check for scanned content"),
);
