---
title: "Understanding Transformers: A Visual Guide"
date: "2024-01-20"
description: "How a transformer reads a sentence: tokens, self-attention, queries and keys, attention heads and positions, with interactive figures you can play with."
tags: ["AI", "Transformers", "Deep Learning", "Tutorial"]
category: "Guides"
animation: "attention"
lang: "en"
translation: "comprendre-les-transformers"
published: true
---

Every large language model you have used, from ChatGPT to Claude to Llama, is a transformer. The architecture comes from a 2017 Google paper, [*Attention Is All You Need*](https://arxiv.org/abs/1706.03762), and almost everything in modern AI is built on it.

This guide explains how a transformer reads a sentence, one idea at a time. Each section has a figure you can play with. You do not need any maths beyond multiplication to follow it.

## What the model is trying to do

A language model does one thing: given some text, it predicts the next piece of text. Ask it to complete "The capital of France is" and it gives a probability to every possible next word, with "Paris" near the top. It writes a whole answer by repeating that step, one word at a time.

The model does not see words directly. The text is first cut into **tokens**, which are whole words or pieces of words, and each token becomes a list of numbers called an **embedding**. In GPT-2, the smallest version uses 768 numbers per token. Words with similar meanings end up with similar lists of numbers.

So the input is a row of vectors, one per token. The problem is that each vector only knows about its own token. The vector for "bank" is the same whether the sentence is about rivers or money. A model has to mix in information from the rest of the sentence before it can understand any word in it.

## Reading one word at a time

Before transformers, the standard tool for text was the recurrent neural network (RNN). An RNN reads the sentence from left to right and carries a summary along with it, updating the summary after each word.

That has two problems. Information from the start of a long sentence fades by the time the network reaches the end, so it struggles to connect words that are far apart. And it is slow to train, because each word has to wait for the one before it to be processed. You cannot spread the work across thousands of GPU cores.

## Self-attention: every word looks at every other word

A transformer drops the running summary. It lets every word look directly at every other word in the sentence, all at once, and decide how much of each one to take in. This is **self-attention**.

The classic example is a pronoun. In "The animal didn't cross the street because it was too tired", the word "it" means the animal. Change one word, "...because it was too wide", and "it" means the street. To understand "it", the model has to look at the rest of the sentence. Tap a word to see what it pays attention to, then switch the last word.

{{figure:attn-explorer}}

After attention, the vector for "it" is no longer just the vector for "it". It is a mix that contains a lot of "animal" (or "street"), so the next layers know what "it" refers to.

## Queries, keys and values

How does a word decide what to look at? Each token's vector is multiplied by three learned matrices, which gives it three new vectors:

1. A **query**: what this word is looking for.
2. A **key**: what this word offers to others.
3. A **value**: the information it passes on if someone looks at it.

A search engine is a fair comparison. Your query is compared with the key of every document, the best matches get the most weight, and what you read is their content, the values.

For one word, attention works in four steps. Take its query and compute a dot product with every word's key, which gives a score. Divide the scores by the square root of the vector size. Turn the scores into weights with softmax, so they are positive and add up to 1. Then add up every word's value, weighted. The figure below does this with three words and tiny vectors, so you can check every number.

{{figure:attn-math}}

Why divide by the square root? With 64 numbers per vector, dot products can get large. Softmax then pushes almost all the weight onto one word and the gradients used for training become tiny. Dividing by √64 = 8 keeps the scores in a range where softmax still spreads the weight.

In code, the whole thing is a few lines of PyTorch. Every word is processed at once, as one matrix multiplication:

```python
import math
import torch
import torch.nn.functional as F

def self_attention(Q, K, V, mask=None):
    # Q, K, V: (batch, tokens, d_k)
    d_k = Q.size(-1)
    scores = Q @ K.transpose(-2, -1) / math.sqrt(d_k)  # (batch, tokens, tokens)
    if mask is not None:
        scores = scores.masked_fill(mask == 0, float("-inf"))
    weights = F.softmax(scores, dim=-1)  # each row adds up to 1
    return weights @ V
```

The `scores` matrix has one row per word and one column per word: it is exactly the grid of "who looks at whom" from the first figure.

## Multi-head attention

One round of attention gives each word one way of mixing in the others. But a sentence has many kinds of relationship at the same time: which word came just before, which noun a verb belongs to, what a pronoun refers to.

So a transformer runs several attentions in parallel, called **heads**, each with its own query, key and value matrices. The original paper used 8 heads per layer, each working on 64 numbers. Each head learns to look for something different, and their outputs are joined back together.

{{figure:attn-heads}}

Nobody tells a head what to specialize in. The patterns come out of training. Researchers who inspect trained models do find heads that track the previous token, heads that link pronouns to nouns, and many that do things we cannot easily name.

## Where is each word?

Attention has one blind spot: it treats the sentence as a set, with no order. Shuffle the words and every word still sees the same other words with the same scores. "The dog bites the man" and "The man bites the dog" would look the same.

The fix is to add information about position to each token's embedding before the first layer. The original paper used **sinusoidal positional encodings**: for each position, a list of sine and cosine waves at different frequencies. Fast waves tell nearby positions apart, slow waves tell distant ones apart.

{{figure:attn-position}}

Many recent models, Llama among them, use a variant called rotary position embeddings (RoPE), which rotates the queries and keys by an angle that depends on the position. The idea is the same: the model gets a signal it can use to tell where each word is and how far apart two words are.

## One transformer block

Attention is the most famous part, but a transformer layer, or **block**, has two parts:

1. **Multi-head self-attention**, where words exchange information.
2. **A feed-forward network**, a small neural network applied to each word separately, where the model processes what it gathered.

Each part has a **residual connection**, meaning its output is added to its input instead of replacing it, and a **layer normalization** that keeps the numbers in a stable range. Both make very deep stacks trainable.

Then the blocks are stacked. The original model had 6 layers in its encoder and 6 in its decoder. GPT-3 has 96. Early layers tend to handle grammar and nearby words; later layers build more abstract meaning.

## Why it can only look back

The models behind chatbots, like GPT, use only the decoder half of the original design. Because they generate text left to right, a word must not see the words after it during training, or predicting the next word would be trivial.

A **causal mask** handles this: the attention scores for every later position are set to minus infinity before the softmax, so their weights become zero. That is the `mask` argument in the code above.

The mask also makes training efficient. A single sentence of 1,000 tokens gives the model 1,000 next-word predictions to learn from, and all of them are computed in one pass.

## Why transformers scale

Attention for every word is computed at once, as large matrix multiplications, which is exactly what GPUs are built for. That is what let researchers train on far more text than RNNs ever could, and bigger models trained on more data kept getting better.

The price is that every word looks at every other word, so the attention grid grows with the square of the text length. Doubling the context makes that part four times more expensive. A lot of current research, and much of the engineering behind long context windows, goes into making that cheaper.

## Not only text

The same architecture works on anything you can cut into tokens. Vision Transformers (ViT) cut an image into 16 by 16 pixel patches and treat each patch as a token. CLIP uses transformers to connect images and text. Whisper uses one to turn speech into text. Once the input is a row of vectors, attention does not care where they came from.

## Further reading

1. [*Attention Is All You Need*](https://arxiv.org/abs/1706.03762), the original 2017 paper.
2. [The Illustrated Transformer](https://jalammar.github.io/illustrated-transformer/) by Jay Alammar, the best visual walkthrough I know.
3. [Let's build GPT: from scratch, in code, spelled out](https://www.youtube.com/watch?v=kCc8FmEb1nY) by Andrej Karpathy, a two-hour video where you write a small transformer yourself.
