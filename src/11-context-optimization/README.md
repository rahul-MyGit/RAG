# 11 · Context optimization

[Course home](../../README.md) · [Previous phase](../10-reranking/README.md)

**Can a contractor claim INR 8,000 for headphones without approval?** Imagine your reranker returned four passages. One contains a lunch announcement and two repeat the same rule. If you keep only the first sentence, you lose the exception that decides the answer.

Context optimization chooses what actually fits into the prompt. Each standalone example starts with the same four passages so you can isolate one change.

```mermaid
flowchart LR
    A[Ranked passages] --> B[Extract evidence] --> C[Merge repeats] --> D[Fit prompt budget] --> E[Prompt with IDs]
```

## 1. Keep the exception

Extractive compression copies relevant sentences. An LLM summary can be shorter but might change a condition. Here we keep sentences about headphones or contractors, with the source ID attached. Compare the before and after. Lunch disappears and approval survives.

[Open the example](01-compression/index.ts) · `bun run src/11-context-optimization/01-compression/index.ts`

## 2. Keep both sources for a repeated rule

Normalize whitespace for comparison. P2 and P3 become one passage with two source IDs. P1 still differs because it mentions lunch. Run compression first in a combined pipeline if you want to merge all three. Keep different versions separate when their dates matter.

[Open the example](02-deduplication/index.ts) · `bun run src/11-context-optimization/02-deduplication/index.ts`

## 3. Fit complete passages

Imagine 48 tokens remain for evidence after reserving instructions, question and output. Count the source labels and separators too. The first passage fits. If the rest would overflow, skip them rather than cutting through a sentence. This demo uses the cached MiniLM tokenizer for illustration. Use your generation model’s tokenizer for its actual limit.

[Open the example](03-token-budgeting/index.ts) · `bun run src/11-context-optimization/03-token-budgeting/index.ts`

## Does the order matter?

[Lost in the Middle](https://arxiv.org/abs/2307.03172) found that some models use evidence less reliably when it sits in the middle of a long prompt. Compare descending relevance with placing strong evidence at both ends. Keep the rule and its exception together. Test the change on the same questions before adopting it.

**Try it** — Remove “contractors” from the compression condition. Is the remaining text enough to answer the question? It gives the amount but omits the approval requirement. Next we’ll teach the assistant to flag that gap.

[Next phase — Generation](../12-generation/README.md)
