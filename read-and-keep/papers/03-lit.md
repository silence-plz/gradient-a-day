---
index: 03
date: 2026-12-23
category: clip
title: 'LiT: Zero-Shot Transfer with Locked-image text Tuning'
short_title: LiT
authors: Xiaohua Zhai et al.
year: 2022
url: https://arxiv.org/abs/2111.07991
keywords:
- locked-image tuning
- frozen image encoder
- pretrained visual representations
- contrastive alignment
- text tower ablation
- zero-shot transfer
- data efficiency
- lit
takeaways:
- Learn ==visual representations== and ==image-text alignment== as separate problems.
- ==Freeze the image tower== to preserve its general visual features during alignment.
---

## Key ideas & findings

![LiT architecture: a frozen pretrained image encoder and trainable text encoder are aligned by contrastive loss](assets/lit-architecture.png)

### Method

- LiT starts with a pretrained image encoder, ==freezes it==, and trains a text encoder to align captions with its image embeddings using a contrastive loss.
- This separates learning a reusable visual representation from learning a language interface to that representation; the image and text towers are not interchangeable.

### Which tower should be locked?

- A pretrained image tower helps; locking it generally works better than fine-tuning it, including in the paper's large-data comparison.
- Fine-tuning the image tower lowers loss on the alignment training data but can degrade ==out-of-distribution alignment== and the generality of its visual features.
- Locking the text tower while training the image tower performs poorly. The text encoder needs room to learn how language maps into the fixed visual space.
- ==Freezing is an optimization constraint==: the text tower must adapt to visual features that cannot move. It also means alignment cannot express visual distinctions missing from those frozen features.

### Ablations worth remembering

- **Image pretraining:** Broad visual features matter more than supervised labels. Self-supervised DINO and MoCo-v3 backbones work well; a narrow classifier can look strong on its own classification task yet be weaker for general image-text retrieval.
- **Text pretraining:** Initializing from pretrained language weights gives a small, consistent lift on the smaller YFCC100m-CLIP experiment; freezing the text tower does not work well. The lift disappears in the paper's larger-data setting.
- **Efficiency:** LiT reaches **78.7%** zero-shot ImageNet accuracy after **300M image-text pairs seen**; the paper compares this with CLIP's **76.2%** after **12.8B pairs seen**. These are training exposures, not unique pair counts, and LiT reuses an image model whose pretraining has its own cost.

## Next papers to explore

- **Can the visual tower keep adapting without losing pretrained features?** [Three Towers: Flexible Contrastive Learning with Pretrained Image Models](https://arxiv.org/abs/2305.16999) adds a frozen third tower that anchors the jointly trained image and text towers.
- **Can the same idea support dense, pixel-level tasks?** [DINOv2 Meets Text: A Unified Framework for Image- and Pixel-Level Vision-Language Alignment](https://arxiv.org/abs/2412.16334) aligns DINOv2 using the class token together with pooled patch tokens.
- **Can language coverage improve while vision stays fixed?** [Fine-tuning CLIP Text Encoders with Two-step Paraphrasing](https://aclanthology.org/2024.findings-eacl.144/) generates caption paraphrases with language models and fine-tunes only CLIP's text encoder.
