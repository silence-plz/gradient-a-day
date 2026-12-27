---
index: 02
date: 2026-12-23
category: clip
title: Scaling Up Visual and Vision-Language Representation Learning With Noisy Text Supervision
short_title: ALIGN
authors: Chao Jia et al.
year: 2021
url: https://arxiv.org/abs/2102.05918
keywords:
- ALIGN
- noisy web data
- EfficientNet-L2
- BERT-Large
- cross-modal retrieval
- multimodal queries
- data scaling
takeaways:
- ==4× noisy data== beat cleaned data.
- ==1:2 image-to-text weighting== worked best for multimodal retrieval.
---

## Key ideas & findings

![ALIGN architecture: noisy image and alt-text pairs feed image and text encoders with bidirectional contrastive learning](assets/align-architecture.png)

### Objective and data

- Trains a dual encoder on **1.8B** noisy image-alt-text pairs.
- Uses ==minimal filtering== instead of heavy caption cleaning.
- Matches image and text pairs with a bidirectional normalized-softmax contrastive loss.

### Model and training setup

- Image encoder: **EfficientNet-L2**; text encoder: **BERT-Large**; both trained from scratch.
- Global pretraining batch: **16,384**; fine-tuning batch: **2,048** to reduce false negatives.
- Temperature initialized at **1.0** with **0.1 label smoothing**; learned during training.
- Uses **LAMB** with weight decay (1e-5).

### Findings to keep

- Larger embedding dimensions improved cross-modal retrieval; image and text encoder capacity both mattered.
- Fixed temperatures of 1/64 and 1/128 were competitive, but 1/32 caused a substantial drop.
- Small models gained little from more data; ==larger models used the extra data better==.
- At equal small data size, noisy ALIGN data lagged behind cleaned data, but at **4× volume** it surpassed Conceptual Captions.
- ALIGN was stronger on image-text and text-image retrieval than on image-image and text-text retrieval because training directly supervises ==cross-modal pairs==. Intra-modal alignment needs additional or curated supervision.

### Multimodal retrieval

- Normalize image embedding U and text embedding V, then combine them for image-plus-text search.
- The paper found a **1:2 image-to-text scale** worked best: Q = normalize(U + 2V).
- Subtraction queries use Q = normalize(U − βV) to remove an attribute or object.

## Next papers to explore

- **How much does filtering matter at fixed compute?** [DataComp](https://arxiv.org/abs/2304.14108) turns dataset design and filtering into a controlled benchmark.
- **Can curation balance concepts systematically?** [MetaCLIP / Demystifying CLIP Data](https://arxiv.org/abs/2309.16671) uses metadata-driven concept balancing for data curation.
