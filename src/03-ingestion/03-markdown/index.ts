const source = "data/company-policies/rules.txt";
const text = await Bun.file(source).text();

for (const section of text.split(/^## /m).filter(Boolean)) {
    const [heading, ...lines] = section.trim().split("\n");

    console.log({ source, heading, content: lines.join("\n") });
}
