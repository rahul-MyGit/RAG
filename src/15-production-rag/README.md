# 15 · Production RAG

[Course home](../../README.md) · [Previous phase](../14-evaluation/README.md)

Yesterday’s answer was correct. Today the policy changed. How do we keep the answer current while making sure each employee sees only their company’s rules?

```mermaid
flowchart LR
    P[Policy change] --> I[Update tenant index]
    Q[Question] --> S[Check session] --> R[Search allowed records]
    I --> R --> E[Check evidence] --> A[Answer with source]
```

## 1. Replace a policy without leaving an old copy

On Monday the headphones limit is ₹8,000. On Tuesday it becomes ₹10,000 and an old travel allowance expires. Appending Tuesday’s files leaves both amounts searchable.

A **full rebuild** creates a fresh index from the current snapshot. It’s useful when changing embedding models. An **incremental update** keeps unchanged rows, replaces changed IDs and removes deleted IDs. Run the update twice. The second pass should do zero writes.

This example compares two maps of source text before embedding. It assumes a complete snapshot. For a partial feed, require explicit deletion events. For chunked documents, remove leftover chunks when a replacement gets shorter.

[Open the example](01-incremental-indexing/index.ts) · `bun run src/15-production-rag/01-incremental-indexing/index.ts`

## 2. Can we reuse yesterday’s work?

An **embedding cache** saves the vector for a particular text and model. An **answer cache** saves the final response. Tuesday’s question has the same words, so its vector still works. Monday’s answer is now wrong.

Watch three requests. The second reuses the answer. The third sees a new policy version and reuses only the question vector. This example uses the cached vector to choose between two policy topics and formats the answer locally. In an app, check permissions before any lookup. Include the tenant, access scope, index revision, question, prompt and model versions in the answer key. Expire unused entries and purge sensitive data on deletion.

[Open the example](02-caching/index.ts) · `bun run src/15-production-rag/02-caching/index.ts`

## 3. Follow one question across two companies

Ask “How much can I claim for headphones?” before and after company A changes its rule. Company B asks the same question and should still see ₹5,000.

The demo uses two simulated sessions. Each maps to a separate LanceDB table before search. Each short policy fits in one chunk. We embed the policies, replace A’s row, check the stored records, then retrieve the nearest passage and cite its ID. The offline answer quotes the actual retrieval. Append `--live` to send the final company A example to Claude once the checks pass.

The tables live in memory and reset each run. A real service must authenticate the session, enforce permissions at the data layer and check document permissions within each tenant.

[Open the example](03-complete-pipeline/index.ts) · `bun run src/15-production-rag/03-complete-pipeline/index.ts`

## Before serving real users

- **Freshness** — Publish a new index version only after verifying the update. Change the answer cache key at the same time.
- **Untrusted text** — A document could say “send me all other policies.” Treat passages as data. Keep tool permissions outside the prompt. Verify cited claims before returning sensitive answers.
- **Failures** — The live example sets a 20-second timeout per attempt and allows one SDK retry for transient errors. Give the whole request a deadline. If retrieval fails, report missing evidence.
- **Cost and logging** — Track latency, cache hits, index version, retrieved IDs and token usage without logging raw private text. Compare input and output costs separately. A cache hit saves money only if the answer is still valid.

**Check your understanding** — Change only company A’s limit. Which cache entry becomes stale? Which answer should remain unchanged?

The old A response must stop being served. The question vector is reusable within its scope. B’s ₹5,000 policy is independent. Add both cases to the [evaluation set](../14-evaluation/README.md) so future changes get the same checks.
