const source = "data/company-policies/rules.json";
const rows = await Bun.file(source).json();

for (const row of rows) console.log({ source, id: row.id, content: row.rule, amount: row.inr });
