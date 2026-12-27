# 07 · Query routing

[Course](../../README.md) · [Previous phase](../06-query-translation/README.md)

A search can find a hotel complaint. It can also miss the fourth receipt. **Routing** decides which source can answer a question before the app builds a query. We have two destinations. Asking for clarification means we wait before choosing one.

```mermaid
flowchart LR
    Q[Question] --> R{Router}
    R -->|Exact aggregate| S[Relational database]
    R -->|Experience| V[Vector database]
    R -->|Unclear| C[Clarify]
```

## 1. Classify the requested operation

Read each question before the label. An exact sum needs all transactions. A review needs descriptive passages. This example uses labelled fixture decisions offline. With an Anthropic key, append `--live` to classify the three questions independently. Unknown labels become a clarification request.

[Open implementation](01-logical/index.ts) · `bun run src/07-routing/01-logical/index.ts`

## 2. Compare route descriptions

Embed the question and two example requests. Choose the closer route unless the scores are close or weak. Test the ambiguous third question. The thresholds are illustrative and need calibration on labelled questions.

[Open implementation](02-semantic/index.ts) · `bun run src/07-routing/02-semantic/index.ts`

## Could a simple rule work?

For a fixed “Show total” button, route directly to SQL. For varied wording, a classifier handles more requests at the cost of an extra call. Semantic routing can run locally but sensitive thresholds can misroute short questions.

**Try it** — “How expensive did the hotel feel?” contains a price cue but asks for an opinion. Send it to travel notes. A router selects a destination. It still needs a precise query for that destination.

[Next phase — Query construction](../08-query-construction/README.md)
