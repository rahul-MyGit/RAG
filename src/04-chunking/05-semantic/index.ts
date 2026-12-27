import { env, pipeline } from "@huggingface/transformers";

env.cacheDir = "./.cache";
const model = await pipeline("feature-extraction", "Xenova/all-MiniLM-L6-v2", { dtype: "q8" });

async function embed(text: string) {
    const result = await model(text, { pooling: "mean", normalize: true });
    return Array.from(result.data as Float32Array);
}

function similarity(a: number[], b: number[]) {
    return a.reduce((sum, x, i) => sum + x * b[i], 0);
}

const text = (await Bun.file("data/company-policies/handbook.txt").text()).trim();

const sentences = text
    .replace(/^## .*$/gm, "")
    .trim()
    .split(/(?<=\.)\s+/);

const groups: string[][] = [[]];
let previous: number[] | undefined;

for (const sentence of sentences) {
    const vector = await embed(sentence);

    // Start a new group when adjacent sentences diverge.
    if (previous) {
        const score = similarity(previous, vector);

        console.log(score.toFixed(2), sentence);
        if (score < 0.25) groups.push([]);
    }

    groups.at(-1)!.push(sentence);
    previous = vector;
}

console.table(groups.map((g) => g.join(" ")));
