import { readdir } from "node:fs/promises";
import { env, pipeline } from "@huggingface/transformers";

env.cacheDir = "./.cache";
const model = await pipeline("feature-extraction", "Xenova/all-MiniLM-L6-v2", { dtype: "q8" });

async function embed(text: string) {
    const result = await model(text, { pooling: "mean", normalize: true });
    return Array.from(result.data as Float32Array);
}

// MiniLM returns unit vectors here, so their dot product gives cosine similarity.
function similarity(query: number[], document: number[]) {
    return query.reduce((score, value, index) => score + value * document[index]!, 0);
}

function evaluate(ranking: string[], relevant: string[], k: number) {
    const gains = ranking.slice(0, k).map((id) => Number(relevant.includes(id)));
    const found = gains.reduce((sum, value) => sum + value, 0);
    const first = gains.indexOf(1);

    // Give earlier hits more credit and compare with a perfect ordering.
    const discount = (i: number) => 1 / Math.log2(i + 2);
    const dcg = gains.reduce((sum, gain, i) => sum + gain * discount(i), 0);
    const ideal = relevant.slice(0, k).reduce((sum, _, i) => sum + discount(i), 0);

    return {
        precision: found / k,
        recall: found / relevant.length,
        hit: Number(found > 0),
        reciprocalRank: first < 0 ? 0 : 1 / (first + 1),
        ndcg: dcg / ideal,
    };
}

const cases = (await Bun.file("data/evaluation/travel.json").json()) as { q: string; ids: string[] }[];
const documents = [];

// Prepare document vectors outside the timed query loop.
for (const file of (await readdir("data/travel")).sort()) {
    if (!file.endsWith(".txt")) continue;
    const text = await Bun.file("data/travel/" + file).text();
    documents.push({ id: file.slice(0, -4), text, vector: await embed(text) });
}

for (const mode of ["literal", "dense"]) {
    let recall = 0,
        mrr = 0,
        elapsed = 0,
        characters = 0;

    for (const { q, ids } of cases) {
        const start = performance.now();
        const vector = mode === "dense" ? await embed(q) : [];

        // Rank both searches with the same cutoff.
        const ranked = documents
            .map((doc) => ({
                ...doc,
                score:
                    mode === "dense"
                        ? similarity(vector, doc.vector)
                        : Number(doc.text.toLowerCase().includes(q.toLowerCase())),
            }))
            .filter((doc) => mode === "dense" || doc.score > 0)
            .sort((a, b) => b.score - a.score)
            .slice(0, 2);
        elapsed += performance.now() - start;

        const result = evaluate(
            ranked.map((d) => d.id),
            ids,
            2,
        );
        recall += result.recall;
        mrr += result.reciprocalRank;
        characters += ranked.reduce((n, d) => n + d.text.length, 0);
        console.log(
            mode,
            q,
            ranked.map((d) => d.id),
        );
    }

    console.log(mode, {
        meanRecall: (recall / cases.length).toFixed(3),
        mrr: (mrr / cases.length).toFixed(3),
        meanMs: (elapsed / cases.length).toFixed(2),
        characters,
    });
}
