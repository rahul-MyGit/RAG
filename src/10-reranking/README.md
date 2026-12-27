# 10 · Reranking

[Course](../../README.md) · [Previous phase](../09-retrieval/README.md)

Imagine a search for PostgreSQL ECONNREFUSED on port 5432. The first result describes connection settings. The second discusses slow queries. The third mentions the exact error. If the prompt has room for only one passage, which do you send?

**Reranking** scores the candidates again before cutting the list down. Both examples start from the same deliberately shuffled shortlist, so you can isolate the effect of the second pass.

```mermaid
flowchart LR
    Q[Question] --> S[Retrieve candidates] --> P[Score with question] --> T[Keep best passage] --> G[Generate]
```

## 1. Read the question and passage together

A bi-encoder embeds documents independently and reuses them for many questions. A cross-encoder processes the question together with each passage. It can compare words across both texts but must run again for every pair. This example downloads a [MiniLM cross-encoder](https://huggingface.co/Xenova/ms-marco-MiniLM-L-6-v2) on first use. Sort its raw scores from high to low. They are not probabilities. In our run the error reference moved from third to first with a score of 5.72.

[Open implementation](01-cross-encoder/index.ts) · `bun run src/10-reranking/01-cross-encoder/index.ts`

## 2. Give Claude the shortlist

Listwise reranking shows all candidates together. Claude returns indices rather than rewriting passages. The offline order [2, 0, 1] selects the third passage first. Validation rejects missing, duplicated or out-of-range IDs. Append `--live` with your Anthropic key for an actual ranking. This sends the question and all three passages.

[Open implementation](02-llm-reranking/index.ts) · `bun run src/10-reranking/02-llm-reranking/index.ts`

## How many candidates should you rerank?

A cross-encoder can batch independent pairs. A listwise prompt allows direct comparison but consumes context as the list grows. A third option is to ask an LLM to grade each pair separately. That avoids a long list but increases calls.

**Try it** — Remove the error reference from the cross-encoder candidates. Can it still return the exact troubleshooting instruction? No. Reranking can reorder only what retrieval found. Check shortlist coverage first, then measure the rank of the supporting passage.

In the Spain example, reranking could bring a train receipt from fourth to third. It still cannot guarantee a complete expense total.

[Next phase — Context optimization](../11-context-optimization/README.md)
