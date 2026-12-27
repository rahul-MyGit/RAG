# 04 · Chunking

[Course](../../README.md) · [Previous phase](../03-ingestion/README.md)

Can a contractor claim headphones? The [handbook](../../data/company-policies/handbook.txt) gives an allowance in one sentence and an exception in the next. If search finds only the first sentence, the answer can be confidently wrong.

A **chunk** is a passage you can retrieve independently. Small chunks make specific facts easy to locate. Larger chunks carry context but can bury the relevant sentence. Compare the same text in every run.

```mermaid
flowchart LR
    A[Handbook] --> B[Sections] --> C[Sentences] --> D[Search a child] --> E[Read its parent]
```

## 1. Cut by length

A hard boundary is cheap and predictable. Find the broken word in the first 64 characters. JavaScript counts UTF-16 code units here. A model counts tokens, so check its tokenizer before choosing a production limit.

[Open implementation](01-fixed-size/index.ts) · `bun run src/04-chunking/01-fixed-size/index.ts`

## 2. Carry the end forward

Keep 64 characters but advance by 40. The next window repeats 24 characters. This can rescue a boundary fact at the cost of storing and retrieving duplicates.

[Open implementation](02-overlapping/index.ts) · `bun run src/04-chunking/02-overlapping/index.ts`

## 3. Prefer natural breaks

Start with sections. Only split an oversized section into lines, then sentences, then words. Hard cuts are a last resort. Check which exceptions survive a 120-character limit.

[Open implementation](03-recursive/index.ts) · `bun run src/04-chunking/03-recursive/index.ts`

## 4. Keep sentences whole

Every period followed by whitespace ends a sentence in this simplified English sample. This preserves words but separates the exception. Abbreviations need a better sentence segmenter.

[Open implementation](04-sentence/index.ts) · `bun run src/04-chunking/04-sentence/index.ts`

## 5. Split when the subject changes

Compare each pair of neighbouring sentences using MiniLM. A low score starts a new group. Change the threshold and watch how often you split. A change in vocabulary can look like a change in topic.

[Open implementation](05-semantic/index.ts) · `bun run src/04-chunking/05-semantic/index.ts`

## 6. Search small and read large

Keep a parent ID on every sentence. A headphone match brings back the complete Equipment section, including the contractor exception. Very large parents can still exceed the prompt budget.

[Open implementation](06-hierarchical/index.ts) · `bun run src/04-chunking/06-hierarchical/index.ts`

## Which boundary should you choose?

| Input | Start with | Watch for |
|---|---|---|
| Plain text | Recursive with modest overlap | Repeated hits |
| Handbook or source code | Document-aware sections or functions | Split tables and missing headings |
| Mixed-topic transcripts | Semantic groups | Threshold sensitivity |
| Exceptions far from the rule | Child search with parent expansion | Oversized parents |

**Late chunking** changes the order. A compatible model first produces contextual token representations for a longer passage. Pool those tokens within each chunk boundary afterwards. This lets a sentence inherit surrounding context, within the model’s input limit.

**Check** — Which strategy returned the exception even when the query matched only the allowance? Parent expansion. Next we’ll decide which representation to store for search.

[Next phase — Indexing](../05-indexing/README.md)
