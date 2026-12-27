const docs = (await Bun.file("data/technical-docs/search.json").json()) as string[];

function tokens(text: string): string[] {
    return text.toLowerCase().match(/[a-z0-9]+/g) ?? [];
}

function bm25(query: string) {
    const corpus = docs.map(tokens);
    const average = corpus.reduce((s, row) => s + row.length, 0) / docs.length;
    const k1 = 1.2,
        b = 0.75;

    return corpus
        .map((row, i) => {
            let score = 0;

            for (const term of new Set(tokens(query))) {
                const frequency = row.filter((t) => t === term).length;
                const count = corpus.filter((r) => r.includes(term)).length;

                // Rare terms carry more weight. Longer passages get a length penalty.
                const rarity = Math.log(1 + (docs.length - count + 0.5) / (count + 0.5));
                const penalty = k1 * (1 - b + (b * row.length) / average);

                score += (rarity * frequency * (k1 + 1)) / (frequency + penalty);
            }

            return { text: docs[i], score };
        })
        .filter((hit) => hit.score > 0)
        .sort((a, b) => b.score - a.score);
}

const question = "PostgreSQL ECONNREFUSED on port 5432";

console.table(bm25(question));
