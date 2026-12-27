# 08 · Query construction

[Course](../../README.md) · [Previous phase](../07-routing/README.md)

“How much did I spend in Spain?” and “Find engineering remote work rules after 2025” need different operations. Construction turns natural language into a precise database request. The examples use in-memory databases and fictional records.

```mermaid
flowchart LR
    Q[Question] --> I[Extract fields] --> V[Validate] --> A[Build allowed query] --> R[Read results]
```

## 1. From question to aggregate

The model selects a country and an operation. The application owns the SQL templates. Spain has two payments, 80,000 and 140,000. The planned budget is separate, so SUM returns 220,000.

[Open implementation](01-text-to-sql/index.ts) · `bun run src/08-query-construction/01-text-to-sql/index.ts`

## 2. Separate meaning from constraints

A self-query retriever converts the request into search text plus structured filters. Only “remote work” needs an embedding. Department is an exact match and “after 2025” excludes 2025 itself.

[Open implementation](02-self-query/index.ts) · `bun run src/08-query-construction/02-self-query/index.ts`

## 3. Reject invalid fields

Try an unknown department, an extra field or a year written as text. Strict validation catches malformed filters before the database sees them.

[Open implementation](03-structured-filters/index.ts) · `bun run src/08-query-construction/03-structured-filters/index.ts`

## Who decides what is allowed?

The first two commands use fixed example JSON offline. With a key, append `--live` for Claude extraction. Invalid JSON or unsupported fields stop the request. A valid department is still subject to the caller’s permissions. In a real application, enforce those independently of model output.

**Check** — If your search returns a 2024 policy, inspect the year filter before changing embeddings. When several eligible documents remain, how should we rank them?

[Next phase — Retrieval](../09-retrieval/README.md)
