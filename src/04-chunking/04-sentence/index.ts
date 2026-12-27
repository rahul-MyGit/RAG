const text = (await Bun.file("data/company-policies/handbook.txt").text()).trim();

const sentences = text
    .replace(/^## .*$/gm, "")
    .trim()
    .split(/(?<=\.)\s+/);

console.table(sentences);
