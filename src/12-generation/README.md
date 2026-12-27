# 12 · Generation

[Course home](../../README.md) · [Previous phase](../11-context-optimization/README.md)

**Is “Headphones are covered” a good answer?** It comes straight from the policy, yet it leaves the contractor’s question unanswered. A good answer must address the question and stay within the evidence.

Run these examples locally. The first two model demonstrations (grounded prompting and structured output) use labelled sample answers. Append `--live` with your Anthropic key to generate new ones. The citation and abstention checks are deterministic.

```mermaid
flowchart LR
    A[Question plus passages] --> B{Enough consistent evidence?}
    B -->|Yes| C[Answer with sources] --> D[Validate]
    B -->|No| E[Explain missing evidence]
```

## 1. Answer in plain language

Read the user question and both policies. P1 tells you the limit. P2 decides whether approval is necessary. A grounded prompt asks for a direct answer and limits claims to those records.

[Open the example](01-grounded-prompting/index.ts) · `bun run src/12-generation/01-grounded-prompting/index.ts`

## 2. Check what the citation proves

A valid ID only proves that the record exists. For an extractive answer, check that the quoted words actually occur in that record. A paraphrase requires a different check.

[Open the example](02-citations/index.ts) · `bun run src/12-generation/02-citations/index.ts`

## 3. Return fields an application can check

Ask for a decision, a limit and references. Zod rejects unexpected fields and invalid IDs. A well-formed number could still be wrong, so check the amount against P1 separately.

[Open the example](03-structured-output/index.ts) · `bun run src/12-generation/03-structured-output/index.ts`

## 4. Handle missing and conflicting rules

Imagine that the allowance is known but the approval clause is missing, or that two current policies disagree. A missing requirement does not mean permission. This small decision table uses explicit policy fields.

[Open the example](04-abstention/index.ts) · `bun run src/12-generation/04-abstention/index.ts`

## What should the caller receive?

Use plain language for a reader. Use validated fields when a UI must render a number or status. In either case, return the evidence and leave unsupported claims out.

**Check** — If P2 disappears, which part can you still answer? The allowance remains INR 8,000. Approval is unknown. Could a second search recover that missing rule?

[Next phase — Advanced RAG](../13-advanced-rag/README.md)
