export function compare(query: number[], document: number[]) {
    if (query.length !== document.length) throw new Error("Dimensions must match");
    const lengths = Math.hypot(...query) * Math.hypot(...document);
    if (!lengths) throw new Error("Cosine needs two nonzero vectors");

    let dot = 0;
    let squaredDistance = 0;
    for (let i = 0; i < query.length; i++) {
        dot += query[i] * document[i];
        squaredDistance += (query[i] - document[i]) ** 2;
    }

    return { euclidean: Math.sqrt(squaredDistance), dot, cosine: dot / lengths };
}

if (import.meta.main) {
    const query = [3, 4];
    const documents = { A: [6, 8], B: [3, 3], C: [0, 15] };
    console.table(Object.entries(documents).map(([name, vector]) => {
        const { euclidean, dot, cosine } = compare(query, vector);
        return { name, euclidean: euclidean.toFixed(2), dot, cosine: cosine.toFixed(2) };
    }));
}
