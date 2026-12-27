# 14 · Evaluation

[Course home](../../README.md) · [Previous phase](../13-advanced-rag/README.md)

How would you know if a rewrite or a new embedding model helped? Freeze the questions, expected evidence and cutoff before comparing two runs. Score retrieval separately from the final answer.

```mermaid
flowchart LR
    Q[Labelled question] --> R[Ranked IDs] --> M[Retrieval metrics]
    R --> A[Answer and citations] --> G[Generation checks]
```

## 1. Score one ranked list

Suppose A, B and C are relevant. The search returns A, D and B. At k = 3, two results are useful and one required record is missing.

| Metric | Question | Result |
|---|---|---|
| Precision@3 | How many of three slots are useful? | 2/3 |
| Recall@3 | How many required records appeared? | 2/3 |
| Hit@3 | Did anything relevant appear? | 1 |
| Reciprocal rank | Where was the first hit? | 1/1 |
| NDCG@3 | How close to the ideal order? | ≈ 0.704 |

With binary relevance, discount each hit by 1/log₂(rank + 1). Here the gain is 1 + 0 + 0.5. Divide by the ideal 1 + 0.631 + 0.5. Average reciprocal ranks over questions for MRR, using zero for no hit. Average hit indicators for hit rate.

[Open the example](01-retrieval-metrics/index.ts) · `bun run src/14-evaluation/01-retrieval-metrics/index.ts`

## 2. Check a claim against its source

A claim can be true even when its citation points to the wrong document. This controlled example uses exact facts and topic labels. A production evaluation also needs human review of paraphrases and unsupported claims.

[Open the example](02-generation-metrics/index.ts) · `bun run src/14-evaluation/02-generation-metrics/index.ts`

## 3. Run two searches on the same questions

Open the [labels](../../data/evaluation/travel.json). Compare whole-question substring matching with MiniLM at k = 2. This intentionally weak baseline is different from BM25. The Spain question needs three records, so even perfect top-two results cannot exceed 2/3 recall for it.

[Open the example](03-comparison/index.ts) · `bun run src/14-evaluation/03-comparison/index.ts`

## Read the numbers in context

On this dataset, literal search missed all three questions. Dense search found a relevant record first every time (MRR 1.000), yet mean recall was only 0.889. The missing hotel receipt explains the gap.

The examples assume unique IDs and at least one relevant source per retrieval case. Test unanswerable cases separately. The comparison reports mean query time after document preparation, including query embedding for dense search. Characters measure retrieved text volume, not billed tokens. No Claude calls are made. For live runs, record actual input and output token usage and apply your model’s prices.

**Try it** — Raise the limit and evaluation cutoff together to 3. Does recall improve? How much more text would you send? Three questions are useful for debugging, far too few to select a production model.

[Next phase — Production RAG](../15-production-rag/README.md)
