---
index: 11
date: 2027-01-02
category: data-prep
title: 'DataComp: In search of the next generation of multimodal datasets'
short_title: DataComp
authors: Samir Yitzhak Gadre et al.
year: 2023
url: https://arxiv.org/abs/2304.14108
keywords:
- DataComp
- CommonPool
- dataset filtering
- data curation
- fixed compute
- CLIP score
- image clustering
- ImageNet
- retrieval
takeaways:
- Treat ==dataset filtering as a first-class optimization variable==
---

## Key ideas & findings

### What DataComp controls

- DataComp asks how much CLIP can improve through **training data alone**. At each scale, it fixes the architecture, optimizer, training recipe and number of samples seen, then evaluates candidate datasets on **38 zero-shot tasks**.
- A filtered dataset smaller than its training budget is sampled over multiple passes. Thus **dataset size** and **samples seen** are different quantities.
- Its main contribution is a ==controlled benchmark for dataset design==, with CommonPool and a bring-your-own-data track, rather than a new encoder or contrastive objective.

### Filtering strategies

- Baselines include no filtering, random subsets, and basic checks for **English captions, caption length, image resolution and aspect ratio**.
- **CLIP-score filtering** keeps image–caption pairs above a similarity threshold or in the top-scoring fraction. **Text-based filtering** selects English captions containing ImageNet class terms.
- **Image-based filtering** clusters CLIP image embeddings, identifies clusters near ImageNet reference images, and keeps pool examples in those clusters. DataComp-1B combines this with CLIP-score filtering.

### Same-size model, different data

- At **ViT-L/14 and 1.1 × 10²¹ training MACs**, ImageNet zero-shot top-1 is **73.1%** for LAION-2B, **75.5%** for OpenAI WIT, and **79.2%** for DataComp-1B.
- Larger LAION-2B runs reach **78.0%** with ViT-H/14 at **6.5 × 10²¹ MACs** and **78.5%** with ViT-g/14 at **9.9 × 10²¹ MACs**. These rows change model size and compute, so the clean data comparison is the ViT-L/14 group above.

### Filtering at the large scale

- With **1.28B samples seen**, the paper reports ImageNet accuracy / average retrieval score as follows: **no filtering 45.9% / 41.9%**; **basic 51.6% / 48.0%**.
- **Text-based 56.1% / 35.2%**; **LAION-style 55.3% / 49.5%**. The text-based filter boosts classification while hurting retrieval here.
- **CLIP L/14 score 57.8% / 46.6%**; **image-based ∩ CLIP score 63.1% / 49.8%**. The combined filter has the best ImageNet result in this group, though its retrieval gain is much smaller.
- ==Filtering quality is task-dependent==: ImageNet alone would hide the retrieval trade-off, so DataComp evaluates across tasks rather than choosing data on one score.
