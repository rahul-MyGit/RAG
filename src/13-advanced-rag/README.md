# 13 · Advanced RAG

[Course home](../../README.md) · [Previous phase](../12-generation/README.md)

**What should happen after the first search fails?** If the only match describes headphone prices, we still need the contractor approval rule. If a question asks for both a budget and actual spending, a second source may be needed instead.

These are small teaching implementations of the control flow. They do not reproduce the training procedures of the research systems.

```mermaid
flowchart LR
    Q[Question] --> R[Retrieve] --> G{Enough evidence?}
    G -->|Yes| A[Answer]
    G -->|Retry available| W[Rewrite once] --> R
    G -->|Limit reached| U[Report gap]
```

## 1. Correct a bad retrieval

The first vector search finds a price. The grader checks for both “contractors” and “approval”. A more specific query recovers the clause. The second run deliberately retries with an unrelated leave query. After two attempts it reports insufficient evidence. This simple word check can miss paraphrases and cannot detect negation.

[Open the example](01-corrective-rag/index.ts) · `bun run src/13-advanced-rag/01-corrective-rag/index.ts`

## 2. Choose a tool after each observation

The Spain question needs an exact sum from a small Spain-only SQLite ledger and a budget from LanceDB. After each result, the next decision sees what is already known. The app allows two distinct tool calls. A repeat or stop ends the loop. Missing evidence prevents generation.

Offline mode scripts the decisions and final wording. Both database queries execute locally. Append `--live` with a key to let Claude choose and summarize using up to three requests. The tools are deliberately scoped to this Spain example.

[Open the example](02-agentic-rag/index.ts) · `bun run src/13-advanced-rag/02-agentic-rag/index.ts`

## Five ways to change the workflow

| Pattern | Decision | Example |
|---|---|---|
| Corrective | Is the retrieved evidence useful? | Rewrite a price query to target approval |
| Self-reflective | Is a draft supported? | Check each claim against its quoted policy |
| Adaptive | How much retrieval does this request need? | Answer a greeting directly, search for a policy |
| Agentic | Which allowed action should run next? | Choose between SQL and vector search |
| Iterative | Which fact is still missing? | Find a trip ID, then retrieve its receipts |

```mermaid
flowchart LR
    Q[Request] --> D{Adaptive choice}
    D --> A[Direct reply]
    D --> T[Select tool] --> O[Observe result] --> F{Missing fact?}
    F -->|Within budget| T
    F -->|Enough| C[Draft and check claims]
    F -->|Exhausted| X[State the gap]
```

An extra call adds latency and can repeat the same mistake. Cap steps and inspect the trace. **Try it** — Reduce the tool limit to one. Which piece of evidence is missing? Would an extra call improve the answer enough to justify its cost?

Further reading · [Corrective RAG](https://arxiv.org/abs/2401.15884) · [Self-RAG](https://arxiv.org/abs/2310.11511) · [Adaptive RAG](https://arxiv.org/abs/2403.14403)

[Next phase — Evaluation](../14-evaluation/README.md)
