export const records = [
    "Spain trip budget",
    "Hotel invoice for Barcelona",
    "Other travel expenses in Madrid",
    "Train tickets for Tokyo"
];

export function search(query: string) {
    const term = query.trim().toLowerCase();
    if (!term) return [];
    return records.filter(title => title.toLowerCase().includes(term));
}

if (import.meta.main) {
    for (const query of ["Spain", "Barcelona", "accommodation"]) {
        console.log(query, search(query));
    }
}
