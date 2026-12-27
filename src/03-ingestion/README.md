# 03 · Document ingestion

[Course](../../README.md) · [Previous phase](../02-naive-rag/README.md)

Where does the headphone allowance appear? In the travel demo a filename was enough. A reader checking a handbook also needs the page or heading. **Ingestion** turns different files into text records while keeping that path back to the source.

Run the examples from the repository root after `bun install`. Each reads a different version of the same policy.

```mermaid
flowchart LR
    A[Files] --> B[Extract text] --> C[Keep source and location] --> D[Records]
```

## 1. Plain text

Keep the filename and trim empty edges. The line break between rules is meaningful. Avoid collapsing all whitespace before deciding how to split.

[Open implementation](01-text/index.ts) · `bun run src/03-ingestion/01-text/index.ts`

## 2. PDF pages

Open the [handbook](../../data/pdfs/handbook.pdf). Page 1 describes leave. Page 2 says INR 8,000 every two years. Extract pages separately so a citation can point straight to page 2. A scan with no text layer needs optical character recognition (OCR). Check the recognized numbers against the page.

[Open implementation](02-pdf/index.ts) · `bun run src/03-ingestion/02-pdf/index.ts`

## 3. Headings

A heading such as Equipment supplies context for the rule below it. This example handles simple level-two headings. Use a Markdown parser for nested headings and fenced code.

[Open implementation](03-markdown/index.ts) · `bun run src/03-ingestion/03-markdown/index.ts`

## 4. Structured rows

Keep IDs and amounts as typed fields. Search the description for meaning and filter on the amount when you need a number. CSV rows can use the same shape after parsing.

[Open implementation](04-structured-data/index.ts) · `bun run src/03-ingestion/04-structured-data/index.ts`

## Check your source

Four copies of the same policy could occupy four search slots. Group duplicates by policy ID and version before indexing, retaining their source locations. Avoid merging different years just because the titles match.

**Try it** — Which record could support a page-number citation? Only the PDF example carries that location. Next, what if a rule and its exception fall on opposite sides of a split?

[Next phase — Chunking](../04-chunking/README.md)
