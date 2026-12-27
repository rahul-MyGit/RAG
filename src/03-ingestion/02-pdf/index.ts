import { extractText } from "unpdf";
const source = "data/pdfs/handbook.pdf";
const { text } = await extractText(await Bun.file(source).bytes(), { mergePages: false });
text.forEach((content, i) =>
    console.log("Page", i + 1, source, content.trim() || "Check for scanned content"),
);
