# 06 · Query translation

[Course](../../README.md) · [Previous phase](../05-indexing/README.md)

“Why is my API slow?” could mean blocked JavaScript, slow SQL or memory pressure. Query translation changes what you search for while preserving what the user asked.

Each demo uses a labelled offline response by default. Append `--live` with an Anthropic key to generate a new one. Offline responses are fixed illustrations. Retrieval and rank fusion run locally on real scores.

```mermaid
flowchart LR
    Q[Question] --> T[Rewrite or expand] --> S[Search each version] --> E[Combine evidence]
```

## 1. Clarify one question

Keep exact terms such as ECONNREFUSED. Replacing them with a generic phrase can lose the most useful clue.

[Open implementation](01-rewriting/index.ts) · `bun run src/06-query-translation/01-rewriting/index.ts`

## 2. Look from several angles

Search three hypotheses separately. Keep the first two hits per search and remove repeated passages. The union improves coverage but has no global ordering.

[Open implementation](02-multi-query/index.ts) · `bun run src/06-query-translation/02-multi-query/index.ts`

## 3. Merge by rank

Reciprocal Rank Fusion gives rank r a vote of 1/(60 + r), starting at 1. A passage ranked second twice gets 2/62, more than a single first place at 1/61. Inspect the lists before the combined result.

[Open implementation](03-rag-fusion/index.ts) · `bun run src/06-query-translation/03-rag-fusion/index.ts`

## 4. Split a multi-part request

Unlike alternate phrasings, both subquestions need evidence. Keep the results attached to their subquestion so a missing answer stays visible.

[Open implementation](04-decomposition/index.ts) · `bun run src/06-query-translation/04-decomposition/index.ts`

## 5. Search with a hypothetical passage

[HyDE](https://arxiv.org/abs/2212.10496) drafts what a relevant passage might sound like. Embed the draft to retrieve real documents. Never cite the draft.

[Open implementation](05-hyde/index.ts) · `bun run src/06-query-translation/05-hyde/index.ts`

## 6. Resolve a follow-up

“What about Japan?” inherits the subject of the previous turn. The standalone question now carries both the country and the operation needed for routing.

[Open implementation](06-conversational/index.ts) · `bun run src/06-query-translation/06-conversational/index.ts`

## When to step back

If a specific error needs background, search a broader question alongside it. Pair “Why does port 5432 refuse connections?” with “How does a client establish a database connection?” Keep the specific query for evidence about this port.

**Check** — Would you use multi-query or decomposition for “Compare Spain and Japan spending”? Decomposition protects both halves. The next decision is whether to search documents or query transactions.

[Next phase — Query routing](../07-routing/README.md)
