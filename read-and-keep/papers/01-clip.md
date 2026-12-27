---
index: 01
date: 2026-12-23
category: clip
title: Learning Transferable Visual Models From Natural Language Supervision
short_title: CLIP
authors: Alec Radford et al.
year: 2021
url: https://arxiv.org/abs/2103.00020
keywords:
- CLIP
- contrastive language-image pretraining
- image-text pairs
- in-batch negatives
- zero-shot classification
- prompt ensembling
takeaways:
- Performance was less sensitive to ==text encoder capacity==
- ==Negative sampling== is integral to CLIP
---

## Key ideas & findings

![CLIP architecture: image and text encoders produce normalized vectors for symmetric contrastive learning](assets/clip-architecture.png)

### Objective and data

- Jointly trains image and text encoders on **400M** web image-text pairs.
- ==Symmetric contrastive loss== matches paired images and text; other in-batch pairs are negatives.

### Training setup

- Global batch: **32,768** pairs; training: **32 epochs**.
- **Adam** with decoupled weight decay; cosine learning-rate schedule.
- Learned temperature: **0.07** initially; logit scale capped at **100**.
- Text encoder capacity mattered less than image encoder scaling.

### Details and findings to keep

- Similar but incorrect pairs have more influence under softmax loss.
- Bigger batches offer more diverse negatives and more chances of ==hard negatives==.
- Prompt averaging improves zero-shot classification; 80 prompts added **3.5 points** on ImageNet.
- Random negatives give weak coverage of subtle ==attribute and relation changes==.

## Next papers to explore

- **Train both encoders?** [LiT](https://arxiv.org/abs/2111.07991) freezes the image encoder.
- **Need softmax?** [SigLIP](https://arxiv.org/abs/2303.15343) uses a pairwise sigmoid loss.
- **All off-diagonal pairs negative?** [ALBEF](https://arxiv.org/abs/2107.07651) uses soft targets for plausible matches.

## Later advances

- **Longer text:** [Long-CLIP](https://arxiv.org/abs/2403.15378) extends CLIP's text input.
- **Robustness:** [Data Determines Distributional Robustness](https://arxiv.org/abs/2205.01397) identifies training-data diversity as the main factor.
- **Compositionality:** [TripletCLIP](https://papers.neurips.cc/paper_files/paper/2024/file/39781da4b5d05bc2908ce08e43bc6404-Paper-Conference.pdf) adds synthetic hard negatives; [Compositional Awareness](https://proceedings.neurips.cc/paper_files/paper/2025/hash/526bed91b080ef0cf7f23747215e6353-Abstract-Conference.html) fine-tunes with related image-caption pairs.
