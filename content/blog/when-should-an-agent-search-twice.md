---
title: "When should an AI agent search its memory twice?"
date: "2026-12-07"
description: "A plain-language tour of my SQE paper: why coding agents need memory, how memory search works, and what happened when I let the agent rewrite its own questions."
tags: ["AI", "Agents", "Memory", "Research", "Retrieval"]
category: "Research"
published: true
---

An AI coding agent can fix a bug today and have no idea it ever did tomorrow. Language models do not remember past sessions on their own. Everything they know about your project has to be put back in front of them, every time.

This article explains, without the jargon, what my preprint [*When Does Query Expansion Help Agent Memory?*](https://arxiv.org/abs/2611.40323) studied and what it found. Short version: a clever trick saved a lot of money, helped a little, and taught me something I did not expect.

## Why an agent needs memory

A model can only read what is in its *context window*, the text it is given for the current step: your request, the files it opened, the output of the commands it ran. When the session ends, that window is wiped.

So agents keep an archive. Every step they take is saved as a small record: what the agent was thinking, the command it ran, and what came back. Here is a real one from my experiment:

```
[THOUGHT] Let's check the exact test name
[ACTION]  pytest tests/test_manager.py -v | grep empty_modname
[OBSERVATION] test_raises_exception_for_empty_modname PASSED
```

Next week, when a similar problem shows up, the agent searches this archive, pulls out the most useful records and puts them back in its context. This is called *retrieval augmented generation*, or RAG. It only works if the search finds the right record.

## The hard part: questions and memories speak different languages

The archive is full of code, file paths and terminal output. The agent's questions are written in plain English. "Which pattern did I use to find groups of digits?" has to find a record that says `DIGIT_GROUP = re.compile(...)`.

There are two common ways to search:

1. **Match the words.** Rank records by how many words they share with the question, giving more weight to rare words. Fast and simple, but blind to synonyms and to code that names things differently.
2. **Match the meaning.** Turn the question and every record into a list of numbers that captures what they are about (an *embedding*), then pick the records whose numbers are closest. This can connect "groups of digits" to `DIGIT_GROUP` even though no word is shared.

You can also run both and merge the two lists. Try the difference yourself:

{{figure:sqe-search}}

In my tests, meaning search was the clear winner. It found the right record in its top five results 69 times out of 100. Word matching managed 30, and merging the two landed in between at 64.

## The idea: when unsure, ask again in other words

Meaning search still misses about a third of the time, often when the question is vague. A popular fix is to have the language model rewrite the question before searching: reword it, or even guess what the answer might look like, then search with all of those versions. The catch is cost. Every rewrite is an extra call to the model, on every single search.

My idea, which I called **SQE** (selective query expansion), was to rewrite only when the first search looks unsure:

{{figure:sqe-steps}}

The "how sure" number is the similarity between the question and the best record found. If it is at least 65%, SQE keeps the first results and spends nothing. If not, the model writes two rewordings and two guesses of what the record might look like, each one searches the archive, and the results are merged. The guesses are thrown away afterwards. The archive itself never changes.

## How I tested it

I took real work logs from coding agents fixing bugs in open source projects (the public SWE-smith dataset) and cut them into steps like the one above. I built 8 archives of 5,000 steps each. For 500 steps in each archive, a language model read the step and wrote a question about it, without copying file names or error codes. That gives 4,000 questions, each with exactly one right answer.

A search counted as a success if that exact step appeared in its top five results. Then I compared plain meaning search, rewriting every question, rewriting a random half, and SQE.

## Did it help?

{{figure:sqe-result}}

Two honest findings:

1. **It saved a lot.** SQE matched the quality of rewriting every question while using 55% fewer tokens, because it only rewrote about half of them.
2. **It helped only a little.** Compared with plain meaning search, SQE found the right step for 0.9 more questions out of 100. Under the hood, it rescued 140 searches and broke 105. Once you account for chance and for the fact that I ran several comparisons, that gain is not solid enough to claim. Rewriting also made the *first* result slightly worse more often, because extra guesses can push a correct answer from first to second place.

## The surprise: unsure is not the same as fixable

The "how sure" score did its job in one sense. Searches it flagged as unsure really were harder: in one archive, they found the right step 62% of the time against 76% for the confident ones.

But that is not the question that matters. What matters is whether a rewrite will *fix* a given search, and the score cannot tell. Try picking yourself:

{{figure:sqe-gate}}

Across 2,000 held-out questions, rewriting fixed about 5 in 100 searches, broke about 4 in 100, and changed nothing for the rest. The searches it fixed and the ones it broke had similar scores. That is why SQE could not reliably beat a version that picked which questions to rewrite **at random**, at the same rate: 69.4% against 68.9%, a gap too small to trust.

Even a perfect picker, one that magically knew in advance which searches a rewrite would fix, would only have lifted the success rate by about 5 points. The ceiling for this kind of trick is low.

## What I take from it

1. **Plain meaning search is a strong baseline** for agent memory. Beat it before adding anything clever.
2. **Being selective is the right instinct for cost.** Rewriting everything doubles the bill for almost no gain.
3. **The real open problem is the signal.** A good gate needs to predict "a rewrite will help here", not just "this search is hard". That is what I want to work on next.

One limit to keep in mind: this experiment measures whether the agent *finds* the stored step. It does not yet measure whether finding it helps the agent fix more bugs.

The paper, code and data are all public: [read the preprint](https://arxiv.org/abs/2611.40323), or see [the paper page](/research/sqe) for the PDF and citation.
