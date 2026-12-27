const reports = await Bun.file("data/company-policies/reports.json").json();

console.table(
    reports.filter((r: { name: string; year: number }) => r.name === "Fieldnote" && r.year === 2026),
);
