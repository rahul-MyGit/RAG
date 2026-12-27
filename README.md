# Retrieval-Augmented Generation (RAG)

Learn how a search system finds evidence for a language model, starting with a folder of travel receipts.

## Course

1. [Foundations — from keyword search to semantic search](src/01-foundation/README.md)
2. [Naive RAG — build the Spain travel assistant](src/02-naive-rag/README.md)
3. [Document ingestion](src/03-ingestion/README.md)
4. [Chunking](src/04-chunking/README.md)
5. [Indexing](src/05-indexing/README.md)
6. [Query translation](src/06-query-translation/README.md)
7. [Query routing](src/07-routing/README.md)
8. [Query construction](src/08-query-construction/README.md)
9. [Retrieval](src/09-retrieval/README.md)

## Run the examples

Install [Bun](https://bun.sh/) and run these commands from the repository root. Tested with Bun 1.3.14.

```sh
bun install --frozen-lockfile
bun run keywords
bun run embeddings
bun run metrics
bun run semantic
bun run rag
```

The first embedding run downloads MiniLM into `.cache/`. Run it once before going offline. The keyword and metric examples need no model. Foundation requires no API key.

Run `bun run typecheck` and `bun test` to verify the examples. The tests also use MiniLM.

Phase 2 previews the prompt locally. Follow the [Claude setup](src/02-naive-rag/README.md#3-give-claude-the-evidence) to enable paid live calls explicitly.
