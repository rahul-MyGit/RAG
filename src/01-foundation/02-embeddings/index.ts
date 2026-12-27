import { env, pipeline } from "@huggingface/transformers";

env.cacheDir = "./.cache";
const model = await pipeline("feature-extraction", "Xenova/all-MiniLM-L6-v2", {
    dtype: "q8"
});

export async function embed(text: string) {
    const output = await model(text, { pooling: "mean", normalize: true });
    return Array.from(output.data as Float32Array);
}

if (import.meta.main) {
    for (const text of ["accommodation", "Hotel invoice for Barcelona"]) {
        const vector = await embed(text);
        console.log(text);
        console.log("Dimensions:", vector.length);
        console.log("First four coordinates:", vector.slice(0, 4));
    }
}
