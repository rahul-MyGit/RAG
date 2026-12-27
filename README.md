# Retrieval-Augmented Generation (RAG)

Learn how a search system finds evidence for a language model, starting with a folder of travel receipts.

## Course

1. [Foundations — from keyword search to semantic search](src/01-foundation/README.md)

## Run the examples

Install [Bun](https://bun.sh/) and run these commands from the repository root. Tested with Bun 1.3.14.

```sh
bun install --frozen-lockfile
bun run keywords
bun run embeddings
bun run metrics
bun run semantic
```

The first embedding run downloads MiniLM into `.cache/`. Run it once before going offline. The keyword and metric examples need no model. Foundation requires no API key.

Run `bun run typecheck` and `bun test` to verify the examples. The tests also use MiniLM.
