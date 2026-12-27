# 05 · Indexing

[Course](../../README.md) · [Previous phase](../04-chunking/README.md)

Two reports both say “Revenue increased by 25%.” Which one describes Fieldnote? Splitting preserved the sentence and lost the company name. At indexing time you choose what to search, what to filter and what to return as evidence.

```mermaid
flowchart LR
    A[Report] --> B[Search representation] --> C[Vector plus ID] --> D[Fetch original by ID]
```

## 1. Embed the passage

Both companies have identical body text. Their vectors tie, even though the IDs differ. A dense vector encodes learned features. A sparse vector uses relatively few active features, often linked to terms.

[Open implementation](01-dense-embeddings/index.ts) · `bun run src/05-indexing/01-dense-embeddings/index.ts`

## 2. Keep exact fields

Store company and year as metadata. Filter before scoring when the question explicitly specifies both. An incorrect year can remove the right answer entirely.

[Open implementation](02-metadata/index.ts) · `bun run src/05-indexing/02-metadata/index.ts`

## 3. Search a summary

Use a short, prewritten description as a second representation of the report. Compare the key and evidence columns. A summary can help find a report but may omit a number that only the original contains.

[Open implementation](03-multi-representation/index.ts) · `bun run src/05-indexing/03-multi-representation/index.ts`

## 4. Restore the missing subject

Compare the raw text with a version prefixed by trusted company and year fields. Both runs return the original passage. This is a deterministic variant of [contextual retrieval](https://www.anthropic.com/research/contextual-retrieval).

[Open implementation](04-contextual-retrieval/index.ts) · `bun run src/05-indexing/04-contextual-retrieval/index.ts`

## What happens at scale?

These demos scan three records in memory to isolate representation choices. A database stores the vectors. A search index changes how it locates candidates.

| Strategy | How it searches | Trade-off |
|---|---|---|
| Flat | Score every eligible row | Complete scan grows with row count |
| HNSW | Navigate layers of connected neighbours | Extra memory for links |
| IVF | Search selected clusters | Can miss a neighbouring cluster |
| Quantization | Compare compressed representations | Less memory, some precision loss |

**ColBERT** keeps many token vectors per passage and compares query tokens at search time. **RAPTOR** recursively clusters and summarizes passages so broad questions can match higher-level summaries. Both require more preparation than one embedding per chunk.

**Try it** — Remove the company from the query. Can you justify preferring one report? Sometimes it is the question that needs more context.

[Next phase — Query translation](../06-query-translation/README.md)
