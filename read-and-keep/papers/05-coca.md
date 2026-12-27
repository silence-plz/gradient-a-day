---
index: 05
date: 2026-12-25
category: clip
title: 'CoCa: Contrastive Captioners are Image-Text Foundation Models'
short_title: CoCa
authors: Jiahui Yu et al.
year: 2022
url: https://arxiv.org/abs/2205.01917
keywords:
- CoCa
- contrastive captioning
- image-text foundation model
- generative attentional pooler
- contrastive attentional pooler
- unimodal text decoder
- multimodal text decoder
- token-level supervision
takeaways:
- ==Contrastive loss== learns global similarity; ==captioning== adds token-level supervision.
- One ==shared image encoder== supports retrieval, captioning, and visual recognition.
---

## Key ideas & findings

### Architecture

![CoCa architecture: cascaded image poolers feed contrastive alignment and caption generation](assets/coca-architecture.png)

- A Vision Transformer encodes the image; a ==generative attentional pooler== produces visual tokens for the multimodal text decoder, then a **contrastive attentional pooler** reduces them to one image embedding.
- The lower, **unimodal text decoder** reads caption tokens without image cross-attention. A learnable **[CLS]** token supplies the text embedding for contrastive alignment with the pooled image embedding.
- The upper, **multimodal text decoder** cross-attends to visual tokens and predicts caption tokens. Thus one model learns a shared retrieval space and an image-conditioned language model.
- Contrastive supervision shapes ==global image-text similarity==, while captioning supplies ==token-level learning signals== that also improve the visual representation used for recognition.

### Pretraining recipe

- Main CoCa model: **2.1B parameters**; the paper's smaller CoCa-Large variant has **787M**. The main model has **40 image encoder layers**, **18 unimodal + 18 multimodal text decoder layers**, and **16 attention heads**.
- Batch: **65,536 image-text pairs**, half from JFT-3B annotated images and half from ALIGN noisy alt-text data; train for **500,000 steps**.
- Objective weights: **captioning : contrastive = 2 : 1**; contrastive temperature is trainable and initialized at **0.07**.
- Optimizer: **Adafactor** with **0.01** decoupled weight decay. Learning rate warms up for **10,000 steps** (2% of training) to **8 × 10⁻⁴**, then decays linearly.
- Text uses a **64k SentencePiece vocabulary**. The default generative pooler outputs **256 visual tokens**.

### Why combine the losses?

- The ==contrastive path== enables zero-shot classification and image-text retrieval using aligned embeddings; the ==captioning path== enables generation and joint image-text understanding.
- CoCa trains both paths end-to-end from scratch in one stage, treating image labels as text alongside web captions.
