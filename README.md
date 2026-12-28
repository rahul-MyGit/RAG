# Retrieval-Augmented Generation (RAG)

Learn how a search system finds evidence for a language model, starting with a folder of travel receipts.

There are 5 chapters: https://brindle-goal-102.notion.site/RAG-Chapter-01-44446b36b2e9804b9eb8d8e33d625a91
Read above notion docs as there respective code is present in this repo

![RAG architecture showing how query translation, routing, indexing and retrieval connect a question to a generated answer](diagrams/rag-overview.png)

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
10. [Reranking](src/10-reranking/README.md)
11. [Context optimization](src/11-context-optimization/README.md)
12. [Generation](src/12-generation/README.md)
13. [Advanced RAG](src/13-advanced-rag/README.md)
14. [Evaluation](src/14-evaluation/README.md)
15. [Production RAG](src/15-production-rag/README.md)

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

## Prepare for offline practice

Each phase links directly to standalone scripts. Run them from the repository root. For example, `bun run src/04-chunking/05-semantic/index.ts` compares neighbouring sentences.

Run `bun test` once while connected to download the embedding and reranking models. Keep the .cache folder. The tests run locally and never request paid Claude responses. To check your setup, disconnect and repeat the command.

The query translation, logical routing, query construction and Claude reranking examples include clearly labelled offline examples of model output. Their local processing still runs. Append `--live` only to scripts that support it to send the sample inputs to Claude using your own key.
