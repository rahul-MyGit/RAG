const source = "data/company-policies/rules.txt";

console.log({ source, text: (await Bun.file(source).text()).trim() });
