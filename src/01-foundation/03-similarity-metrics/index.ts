export function euclideanDistance(a: number[], b: number[]) {
    if (a.length !== b.length) throw new Error("Dimensions must match");

    let squaredDistance = 0;
    for (let i = 0; i < a.length; i++) {
        squaredDistance += (a[i] - b[i]) ** 2;
    }
    return Math.sqrt(squaredDistance);
}

export function dotProduct(a: number[], b: number[]) {
    if (a.length !== b.length) throw new Error("Dimensions must match");

    let sum = 0;
    for (let i = 0; i < a.length; i++) {
        sum += a[i] * b[i];
    }
    return sum;
}

export function cosineSimilarity(a: number[], b: number[]) {
    const dot = dotProduct(a, b);
    const lengthA = Math.hypot(...a);
    const lengthB = Math.hypot(...b);
    if (!lengthA || !lengthB) throw new Error("Cosine needs two nonzero vectors");

    return dot / (lengthA * lengthB);
}

if (import.meta.main) {
    const query = [3, 4];
    const documents = { A: [6, 8], B: [3, 3], C: [0, 15] };
    console.table(Object.entries(documents).map(([name, vector]) => ({
        name,
        euclidean: euclideanDistance(query, vector).toFixed(2),
        dot: dotProduct(query, vector),
        cosine: cosineSimilarity(query, vector).toFixed(2)
    })));
}
