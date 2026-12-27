import { env, pipeline } from "@huggingface/transformers";

env.cacheDir = "./.cache";
const model = await pipeline("feature-extraction", "Xenova/all-MiniLM-L6-v2", { dtype: "q8" });

async function embed(text: string) {
    const result = await model(text, { pooling: "mean", normalize: true });
    return Array.from(result.data as Float32Array);
}

const vectors = new Map<string, number[]>();
const answers = new Map<string, string>();

const topics = [
    { id: "headphones", vector: await embed("Headphones reimbursement") },
    { id: "leave", vector: await embed("Annual leave days") },
];

function similarity(query: number[], topic: number[]) {
    return query.reduce((sum, value, index) => sum + value * topic[index], 0);
}

async function ask(question: string, policy: { version: number; limit: string }) {
    const scope = ["company-a", "staff"];
    const vectorKey = JSON.stringify([...scope, "MiniLM-L6-v2-q8", question]);
    const answerKey = JSON.stringify([vectorKey, policy.version, "template-v1"]);

    const cached = answers.get(answerKey);
    if (cached) return "Answer hit → " + cached;

    // A policy edit changes the answer key but leaves the question unchanged.
    const reused = vectors.get(vectorKey);
    const vector = reused ?? (await embed(question));
    if (!reused) vectors.set(vectorKey, vector);

    // Search the two topics again when the response has expired.
    const [best] = topics
        .map((topic) => ({ id: topic.id, score: similarity(vector, topic.vector) }))
        .sort((a, b) => b.score - a.score);

    const answer = best.id === "headphones" ? "Headphones limit: " + policy.limit : "Annual leave: 20 days";
    answers.set(answerKey, answer);

    return (reused ? "Vector hit" : "Cold start") + " → " + answer;
}

const question = "How much can I claim for headphones?";
const monday = { version: 1, limit: "INR 8,000" };

console.log(await ask(question, monday));
console.log(await ask(question, monday));
console.log(await ask(question, { version: 2, limit: "INR 10,000" }));
