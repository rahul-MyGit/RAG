import { env, AutoTokenizer, AutoModelForSequenceClassification } from "@huggingface/transformers";

env.cacheDir = "./.cache";

const docs = (await Bun.file("data/technical-docs/search.json").json()) as string[];
const question = "How do I fix PostgreSQL ECONNREFUSED on port 5432?";
const candidates = [docs[1], docs[3], docs[0]];

console.log("Before", candidates);

const id = "Xenova/ms-marco-MiniLM-L-6-v2";
const tokenizer = await AutoTokenizer.from_pretrained(id);
const model = await AutoModelForSequenceClassification.from_pretrained(id, { dtype: "q8" });

const results = [];

// Score each question and passage together in one model input.
for (const text of candidates) {
    const inputs = tokenizer(question, { text_pair: text, truncation: true });
    const { logits } = await model(inputs);
    results.push({ text, score: Number(logits.data[0]) });
}

results.sort((a, b) => b.score - a.score);
console.table(results);
console.log("First:", results[0].text);
