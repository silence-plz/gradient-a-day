---
index: 10
date: 2026-12-31
category: clip
title: 'An Inverse Scaling Law for CLIP Training'
short_title: CLIPA
authors: Xianhang Li et al.
year: 2023
url: https://arxiv.org/abs/2305.07017
keywords:
- CLIPA
- inverse scaling law
- image tokens
- text tokens
- input sequence length
- low-resolution pretraining
- full-resolution fine-tuning
- LAION-400M
- GPU hours
- retrieval
- compositional understanding
- NegCLIP
takeaways:
- ==Larger encoders need fewer input tokens== to retain competitive CLIP performance.
- ==Low-token pretraining plus brief full-token fine-tuning== cuts training cost.
---

## Key ideas & findings

### Training recipe

- CLIPA's ==inverse scaling observation== is empirical: larger image and text encoders tolerate shorter input sequences with a smaller performance drop. **Which tokens remain matters**; image resizing preserves more useful information than random patch dropping, while syntax-aware masking is strong for very short text.
- The practical recipe pretrains on **small images and short captions**, then briefly fine-tunes on **224 × 224 images and up to 32 text tokens**. In the limited-resource comparison, CLIPA sees **2.56B LAION-400M pairs** during pretraining plus **128M** during fine-tuning.

### Training with limited resources

- **OpenCLIP baselines:** B/32 (~151M parameters) at 224 × 224 uses **4,600 GPU-hours** for **62.9%** ImageNet zero-shot top-1; B/16 (~150M) uses **10,700 GPU-hours** for **67.1%**.
- **CLIPA-B/16, 141M parameters:** 112 × 112 pretraining, **444 GPU-hours**, **63.2%** ImageNet.
- **CLIPA-L/16, 414M parameters:** 64 × 64 pretraining, **628 GPU-hours**, **67.8%** ImageNet; at 96 × 96 with shorter text, **826 GPU-hours**, **69.3%**. All three CLIPA runs use **8 A100 GPUs**.
- These GPU-hour comparisons are **not token-only ablations**: the cited OpenCLIP baselines saw **12.8B** examples at full resolution, while these CLIPA runs saw 2.56B plus 128M.

### What scaling does not solve

- ==Classification and retrieval diverge==: changing to DataComp-1B raises CLIPA-H/14 ImageNet accuracy in the paper's comparison, yet some Flickr30k retrieval scores fall. A better broad classifier is not automatically a better fine-grained retriever.
- On **ARO** relation, attribute, and order tests, CLIPA-B/16 and OpenCLIP-B/16 both remain limited. An extra **NegCLIP composition-aware hard-negative fine-tune** sharply improves both; that supervision is separate from CLIPA's low-token recipe.
- The useful design question is not only **how many tokens or FLOPs** to spend, but **which information and supervision** the task needs.
