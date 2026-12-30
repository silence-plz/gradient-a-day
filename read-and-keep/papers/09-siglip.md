---
index: 09
date: 2026-12-31
category: clip
title: 'Sigmoid Loss for Language Image Pre-Training'
short_title: SigLIP
authors: Xiaohua Zhai et al.
year: 2023
url: https://arxiv.org/abs/2303.15343
keywords:
- SigLIP
- SigLiT
- pairwise sigmoid loss
- contrastive learning
- softmax
- bias initialization
- large batch
- hard negatives
- multilingual retrieval
- weight decay
- false negatives
- composed image retrieval
takeaways:
- ==Bias initialization== matters when negative pairs greatly outnumber positives.
- ==Larger batches can hurt==; gains saturate around 32k in the paper's settings.
---

## Key ideas & findings

### Objective

- CLIP's **softmax loss** normalizes each matched image-text score against the other texts and images in the batch, where \(s_{ij}=t\,x_i^\top y_j\) for normalized embeddings:

\[L_{\mathrm{softmax}}=-\frac{1}{2N}\sum_i\left[\log\frac{e^{s_{ii}}}{\sum_j e^{s_{ij}}}+\log\frac{e^{s_{ii}}}{\sum_j e^{s_{ji}}}\right]\]

- SigLIP instead labels each pair \(z_{ij}=+1\) when matched and \(-1\) otherwise, and uses an **independent sigmoid loss** with learned \(t=e^{t'}\) and bias \(b\):

\[L_{\mathrm{sig}}=-\frac{1}{N}\sum_{i,j}\log\sigma\!\left(z_{ij}(t\,x_i^\top y_j+b)\right)\]

- No batch-wide softmax denominator is needed. ==Chunked pairwise computation== avoids materializing the full similarity matrix at once, reducing peak loss memory and simplifying distributed training.

### Training findings

- Initialize the learned bias at **\(b=-10\)** (and \(t'=\log 10\)): it starts near the prior implied by many more negative than positive pairs, avoiding large early corrections.
- Sigmoid is especially competitive at **small batches**; the advantage narrows at large batches. Benefits flatten around **32k**, and batches above 32k hurt average **XM3600 multilingual retrieval** in the paper's setup. Hard negatives carry more useful signal than easy ones.
- For an **unlocked pretrained vision tower**, disabling weight decay on its pretrained weights preserves representation quality; the paper applies decay to the newly initialized text tower. At large batch sizes, reducing Adam/AdaFactor **\(\beta_2\) from 0.999 to 0.95** helps recover from gradient spikes.

### Limits

- Off-diagonal pairs are treated as negatives, so ==false negatives== can still be pushed apart. The binary objective does not encode graded semantic relevance or produce an automatically calibrated relevance probability.
- SigLIP is an image-text dual encoder, not a native **composed image retrieval** architecture. Softmax can match or beat sigmoid at some large batch sizes; there is no universal loss-function winner.
