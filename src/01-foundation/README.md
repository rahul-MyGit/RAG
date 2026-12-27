# 01 · Retrieval-Augmented Generation

You have 100 travel PDFs. You ask Claude **“How much did I budget for Spain, and did I overspend?”** Which files would you open first?

A budget tells you what you planned. A hotel invoice and a report of the other expenses tell you what you paid. A Tokyo train ticket adds nothing to this answer.

**Retrieval-Augmented Generation (RAG)** gives a language model evidence for the question in front of it.

1. **Retrieve** the relevant passages from your collection.
2. **Augment** the prompt with those passages, their sources and the original question.
3. **Generate** an answer that you can check against the sources.

A coding assistant can retrieve the files that verify a login. A support assistant can retrieve the policy for returning an opened laptop. The question changes which evidence the model sees.

## How much context do we need?

![Sending 100 PDFs costs 500,000 document tokens. Selecting three costs 15,000.](../../diagrams/01-foundation/spain-search.png)

Assume each PDF contains 5,000 tokens. Sending all 100 takes 500,000 document tokens per question. Sending three takes 15,000. That saves **97% of the document tokens** in this example. The total bill also depends on caching, retrieval and the model’s response.

| Spain record | Amount | How to use it |
| --- | ---: | --- |
| Planned budget | ₹2,00,000 | Compare against the total |
| Barcelona hotel | ₹80,000 | Add once |
| Other expenses | ₹1,40,000 | Add once because this report excludes the hotel |

The expenses add up to ₹2,20,000. That puts you ₹20,000 over budget.

**Why use retrieval instead of fine-tuning?** Suppose the hotel sends a corrected invoice tomorrow. With RAG, replace the record and refresh its searchable copy. Fine-tuning updates model parameters through training and can help teach a repeated task such as categorizing receipts. For a changing amount, you want to read the current invoice and cite it.

## What happens when the words don’t match?

Run the commands from the [repository root](../../README.md) after installing dependencies. Both searches use the same four titles.

### 1. Search for the words

[Open the keyword search](01-keyword-search/index.ts) · Run `bun run keywords`

| Query | Matching title |
| --- | --- |
| Spain | Spain trip budget |
| Barcelona | Hotel invoice for Barcelona |
| accommodation | No matches |

The program checks whether the query occurs inside the title. The hotel invoice never says “accommodation”. How could we find it anyway?

### 2. Turn text into vectors

A **vector** is an ordered list of numbers. An **embedding** is a vector that represents an item so we can compare it with others. Imagine that four short documents and a query each had just two coordinates.

![The lion query is closer to cat and dog than to invoice or rental agreement.](../../diagrams/01-foundation/lion-search.png)

In this illustration, lion sits at [3, 3]. Cat at [2, 2] and dog at [4, 2] are both one step sideways and one step down. By straight-line distance they are the two nearest results. Asking for the two best matches is called **top-k retrieval**, with k = 2.

In the real example, [MiniLM](https://huggingface.co/Xenova/all-MiniLM-L6-v2) generates 384 coordinates for each title and for the question. We use the same model so the coordinates are comparable.

[Open the embedding example](02-embeddings/index.ts) · Run `bun run embeddings`

Look at the first four coordinates for each input. A single word and a whole title both produce 384 numbers. The coordinates differ. How can we compare the two lists without reading every number?

### 3. How do we compare 384 numbers?

Start with two. The question is Q = [3, 4]. Three documents are A = [6, 8], B = [3, 3] and C = [0, 15]. Which is the best match?

![B ends nearest to Q. C has the largest dot product. A points along Q.](../../diagrams/01-foundation/metric-winners.png)

[Open the calculation](03-similarity-metrics/index.ts) · Run `bun run metrics`

| Metric | What it measures | A | B | C |
| --- | --- | ---: | ---: | ---: |
| Euclidean distance | Gap between tips, smaller wins | 5 | **1** | 11.40 |
| Dot product | Alignment weighted by length, larger wins | 50 | 21 | **60** |
| Cosine similarity | Direction, larger wins | **1** | 0.99 | 0.80 |

<details>
<summary>Euclidean distance · Why does B win?</summary>

Subtract each coordinate, square the gaps, add them and take the square root. For Q and B the horizontal gap is zero and the vertical gap is one.

√((3 − 3)² + (4 − 3)²) = √1 = **1**.
</details>

<details>
<summary>Dot product · Why does C beat A?</summary>

Multiply matching coordinates and add. Q · C = 3 × 0 + 4 × 15 = **60**. Q · A = 3 × 6 + 4 × 8 = **50**. C’s long vertical component gives it the advantage.
</details>

<details>
<summary>Cosine similarity · Why does A win?</summary>

Divide the dot product by both vector lengths. Q has length √(3² + 4²) = 5. A has length 10. Their cosine is 50 ÷ (5 × 10) = **1**. They point in exactly the same direction.
</details>

#### What does normalization do?

![Dividing both coordinates of the vector 3,4 by 5 gives a unit vector 0.6,0.8.](../../diagrams/01-foundation/unit-vector.png)

Slide the tip of an arrow along its line until its length is 1. For Q, divide each coordinate by 5. The new coordinates are [0.6, 0.8]. Check the length with √(0.36 + 0.64) = 1. An embedding with 384 coordinates still has 384 coordinates after normalization.

### 4. Search by meaning

[Open the semantic search](04-semantic-search/index.ts) · Run `bun run semantic`

Return to the four titles from the keyword search. The program embeds each title once, then embeds your question. It scores each title with cosine similarity and sorts the scores from highest to lowest. Predict which title will come first for “accommodation”.

Here’s what the model returned for **accommodation** in a local run.

| Title | Cosine similarity |
| --- | ---: |
| Hotel invoice for Barcelona | 0.360 |
| Other travel expenses in Madrid | 0.234 |
| Spain trip budget | 0.203 |
| Train tickets for Tokyo | 0.095 |

The hotel invoice now comes first. A similarity of 0.360 is a ranking signal, not a 36% probability. The last result also gets a score even though it tells us nothing about accommodation.

## Where do the vectors live?

Our demo embeds all four titles each time it runs. For 100 PDFs, we can save that work. A **vector database** such as LanceDB can keep each embedding alongside the original passage and its filename. Preparing these rows for search is called **indexing**.

When a question arrives, embed it once, find the nearest rows and give Claude their text and filenames. The vector helps locate the invoice. The text contains the amount.

## Can the top three be wrong?

A new ₹6,000 train receipt arrives. The other expenses report excludes this new ticket. Suppose the search ranks the records like this.

![The train receipt ranks fourth and falls outside the top-three cutoff.](../../diagrams/01-foundation/ranked-expenses.png)

**Before opening the answer**, work out the revised total. What happens if Claude sees only the first three records?

<details>
<summary>Check the missing receipt</summary>

The three selected records support a subtotal of ₹2,20,000. Including the ticket brings spending to ₹2,26,000 and the overrun to ₹26,000. The arithmetic can be right even when the evidence is incomplete.

Increasing k to 4 fixes this example. For an exact total across an unknown number of purchases, select all transactions for the trip, check for duplicates and sum the amounts in code or SQL. Semantic search is useful for finding a passage like “What did I think of the hotel?”
</details>

**Try one change.** In the semantic search example, replace “accommodation” with “rail travel”. Predict the first title and run it again. Read the title before deciding whether the result answers your question.

Next we’ll store the travel records, inspect the exact evidence sent to Claude and generate an answer with sources.

Further reading · [The original RAG paper](https://arxiv.org/abs/2005.11401) · [Transformers.js feature extraction](https://huggingface.co/docs/transformers.js/en/api/pipelines)

[Next phase — Build a Naive RAG assistant](../02-naive-rag/README.md)
