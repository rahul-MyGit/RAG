# 02 · Build a Naive RAG assistant

[Course home](../../README.md) · [Previous phase — Foundations](../01-foundation/README.md)

> What was my budget for Spain and how much did I actually spend?

In Foundations we searched **titles**. A title can point to the right hotel invoice, but it can't tell us how much we paid. This time we'll search the **contents** of six travel records and follow the selected text all the way into Claude's prompt.

**Naive RAG** is the simplest version of that workflow. Search once with the original question, take the top matches and ask the model to answer from them. There's no second search to check whether anything was missed.

![Index the files once. At question time search the saved vectors and combine the selected text with the original question.](../../diagrams/02-naive-rag/trip-flow.png)

Follow the two paths out of the question. Its embedding helps the database find evidence. Its original wording tells Claude what to do with that evidence.

## Run any example independently

From the repository root, run `bun install --frozen-lockfile` once. The first embedding run downloads MiniLM. After that, the four commands below work locally without an API key. Each folder contains the complete code needed for that step.

| Open the implementation | Run | What to look for |
| --- | --- | --- |
| [01 · Indexing](01-indexing/index.ts) | `bun run index-travel` | Six rows with 384 dimensions each |
| [02 · Retrieval](02-retrieval/index.ts) | `bun run retrieve` | Ranked filenames |
| [03 · Generation](03-generation/index.ts) | `bun run generate` | A prompt built from three hand-picked records |
| [04 · Complete pipeline](04-complete-pipeline/index.ts) | `bun run rag` | A prompt built from search results |

The last two commands preview the user message. Add `--live` to send it to Claude. You can start directly with the complete pipeline.

## 1. Index once and search many times

Open the [travel folder](../../data/travel/). Three files describe the Spain trip. The other three contain a Dubai hotel bill, a Japan train fare and an Italy budget. Each file is short enough to use as one passage.

Run **`bun run index-travel`**. In [buildIndex](01-indexing/index.ts), each file becomes a row in the local LanceDB table.

| Field | Example | Why keep it? |
| --- | --- | --- |
| filename | spain-hotel.txt | Let the reader check a claim |
| content | On my Spain trip I spent ₹80,000… | Supply the amount to Claude |
| vector | 384 numbers from MiniLM | Compare the passage with a question |

The earlier array demo repeated this work on every run. Here the table survives in `.rag-db/naive`. Retrieval and the complete pipeline build it automatically if it's missing. **After editing a travel file, rerun the indexing command.** It replaces the demo table. Otherwise the saved text stays unchanged.

## 2. Retrieve the evidence

Run **`bun run retrieve`**. In [retrieve](02-retrieval/index.ts), the question goes through the same embedding model as the documents. LanceDB orders the rows by cosine distance and returns up to k matches. A smaller distance ranks earlier.

![Illustrative travel vectors with the Spain question near its budget, hotel and expense records.](../../diagrams/02-naive-rag/trip-map.png)

The graph illustrates the idea in two dimensions. Here is the actual ranking for our six files with **k = 3**.

| Rank | Source | What the passage establishes |
| --- | --- | --- |
| 1 | [Spain budget](../../data/travel/spain-budget.txt) | ₹2,00,000 was the spending limit |
| 2 | [Other expenses](../../data/travel/spain-expenses.txt) | ₹1,40,000 excludes accommodation |
| 3 | [Hotel invoice](../../data/travel/spain-hotel.txt) | ₹80,000 paid in Barcelona |

**Which two amounts should you add?** The first result is the budget. Adding all three numbers would count the plan as a payment. The word “excludes” in the second passage tells us the hotel bill belongs in the sum.

## 3. Give Claude the evidence

Run **`bun run generate`**. This [standalone example](03-generation/index.ts) deliberately selects the three Spain files by name. That lets you inspect how the prompt is built without depending on search.

- **Augmentation** happens in `buildPrompt`. It places a filename above each passage, joins the passages and appends the question.
- **Generation** happens in `generate`. The system instruction asks Claude to use the records, cite filenames and flag missing information. The SDK sends that instruction with the user message when you choose live mode.

For a live answer, copy [.env.example](../../.env.example) to `.env` if you don't already have one. Set `ANTHROPIC_API_KEY` privately. You can change `CLAUDE_MODEL` to a model your account supports. Run **`bun run generate --live`**. This sends the selected records and question to Claude and uses API credits.

## 4. Connect search to generation

Run **`bun run rag`** and compare the prompt with the previous one. In the [complete pipeline](04-complete-pipeline/index.ts), the question and k are editable near the bottom of the file. The filenames now come from the search result. There is no hard-coded list of Spain records.

For the original question, both approaches select the same three files. Run **`bun run rag --live`** to ask Claude. A supported answer could read like this.

> You budgeted ₹2,00,000 (spain-budget.txt). The hotel cost ₹80,000 (spain-hotel.txt) and other expenses totalled ₹1,40,000 (spain-expenses.txt). You spent ₹2,20,000, which is ₹20,000 over budget.

Check the citations against the files. The figures are from the original six-file example, before the extra train receipt in Foundations.

## What happens if we send fewer records?

Change k from 3 to 2 in the complete pipeline. Run `bun run rag` again. Before asking Claude, check the evidence yourself. Can you still give an exact total?

<details>
<summary>Check the missing amount</summary>

The hotel invoice ranked third, so it disappears. The remaining text explicitly excludes the hotel. ₹1,40,000 is a subtotal. An answer should flag the missing accommodation cost. If it claims an exact total, inspect the retrieved text first, then the generation instructions.
</details>

Restore k to 3. Try asking “Which airline did I fly to Spain?” The search still returns passages, but none names an airline. This is a useful test of whether the assistant admits when evidence is missing.

So far, we could read every file as plain text. What if the hotel invoice is a PDF and the relevant amount is on page three? The next step is document ingestion.

[Next phase — Document ingestion](../03-ingestion/README.md)
