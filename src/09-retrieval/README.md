# 09 · Retrieval

[Course](../../README.md) · [Previous phase](../08-query-construction/README.md)

A developer searches for “PostgreSQL ECONNREFUSED on port 5432”. The error code is precise. A second developer might describe the same problem as “my database refuses connections”. Try both queries against the [same five passages](../../data/technical-docs/search.json).

```mermaid
flowchart LR
    A[Question] --> D[Dense search]
    A --> L[Keyword search]
    L --> F[Rank fusion]
    D --> F
    F --> R[Candidates]
```

## 1. Search by meaning

Embed the question and passages with MiniLM. Rank by cosine similarity. Useful for paraphrases, but a nearby topic may mention the wrong error code.

[Open implementation](01-dense/index.ts) · `bun run src/09-retrieval/01-dense/index.ts`

## 2. Search by terms

BM25 rewards matches on rare terms, limits the benefit of repeating a word and adjusts for document length. In this collection ECONNREFUSED is more distinctive than “database”. Try replacing the code with a paraphrase.

[Open implementation](02-bm25/index.ts) · `bun run src/09-retrieval/02-bm25/index.ts`

## 3. Combine the lists

Take the first three hits per retriever. A first-place passage in both lists gets 2/61 under reciprocal rank fusion. This avoids mixing raw scores with different scales. Weighted score fusion is an alternative when you can calibrate both scales.

[Open implementation](03-hybrid/index.ts) · `bun run src/09-retrieval/03-hybrid/index.ts`

## 4. Restrict the eligible set

Filter to sales before ranking the policy text. With post-filtering, retrieving just one row and then dropping an engineering match could leave an empty list.

[Open implementation](04-metadata-filtering/index.ts) · `bun run src/09-retrieval/04-metadata-filtering/index.ts`

## 5. Trade repetition for variety

Maximal marginal relevance subtracts a redundancy penalty from relevance. With weight 1, the duplicate can win twice. At 0.4 the duplicate disappears, but a less relevant memory-pressure passage enters. Diversity can cost relevance.

[Open implementation](05-mmr/index.ts) · `bun run src/09-retrieval/05-mmr/index.ts`

## 6. Recover the neighbouring rule

A sentence can match “headphones” but omit the contractor condition. Follow the parent ID to recover the full section.

[Open implementation](06-parent-document/index.ts) · `bun run src/09-retrieval/06-parent-document/index.ts`

## 7. Allow zero results

Top-k returns the best available passages. A threshold can remove weak hits, including all of them. Compare a known error with a gardening question. At 0.45 the error returns one passage and the gardening question returns none. Tune the cutoff on labelled questions for your own model.

[Open implementation](07-similarity-threshold/index.ts) · `bun run src/09-retrieval/07-similarity-threshold/index.ts`

## Choose by failure mode

| Symptom | First experiment |
|---|---|
| Missed exact identifier | BM25 or hybrid |
| Missed paraphrase | Dense search |
| Five near duplicates | MMR |
| Correct passage missing a condition | Parent expansion |
| Irrelevant hits for every question | Evaluate a threshold |

**Check** — Does a larger candidate pool mean you should send every passage to Claude? Keep enough candidates for recall. Next, score a smaller shortlist more carefully.

[Next phase — Reranking](../10-reranking/README.md)
