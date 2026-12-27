---
index: 06
date: 2026-12-27
category: clip
title: 'FILIP: Fine-grained Interactive Language-Image Pre-Training'
short_title: FILIP
authors: Lewei Yao et al.
year: 2021
url: https://arxiv.org/abs/2111.07783
keywords:
- FILIP
- fine-grained image-text alignment
- late interaction
- patch-token matching
- MaxSim
- multi-vector contrastive learning
- asymmetric similarity
- token selection
takeaways:
- Patch-to-word late interaction preserves fine-grained alignment without cross-attention.
- Multi-vector contrastive learning can scale when token count, dimension, and precision are controlled.
---

## Key ideas & findings

### Model architecture

![Two independent encoders produce patch and word tokens; directional MaxSim scores train a contrastive objective](assets/filip-architecture.png)

- A single global image or text embedding can hide which words match which visual regions. FILIP retains patch and word token embeddings from separate encoders and compares them after encoding.
- Each image patch finds its best matching word; averaging those maxima gives the **image-to-text** score. Reversing the roles gives the **text-to-image** score. The two scores need not be equal.
- Both directional scores enter a contrastive training loss. This gives fine-grained interaction without a cross-attention module, while image and text features can still be computed independently.
- The paper trains new encoders with this loss; applying late-interaction scoring to already frozen encoders is a separate experiment, not its reported training result.

### Models and efficiency

- **FILIPbase** uses a ViT-B/32 image encoder; **FILIPlarge** uses ViT-L/14. Both project tokens into a 256-dimensional joint space.
- The token-pair comparisons cost more than global cosine similarity. To scale training, FILIP communicates fp16 features and retains the **25% most representative tokens per image or text** before communication across workers. This is token selection, not sample selection.
- In the paper's efficiency ablation, 256-dimensional fp16 features with 25% tokens took **1.39 s/step and 16.1 GB**, versus **2.85 s/step and 26 GB** for 512-dimensional fp32 features with all tokens; ImageNet zero-shot top-1 was **34.3% versus 34.6%**.

### What the experiments show

- On the paper's filtered YFCC100M ablation, image augmentation, back translation, and late interaction each helped. The full FILIPbase reached **33.4% MSCOCO image-to-text R@1** and **37.8% ImageNet zero-shot top-1**, versus **25.0%** and **30.4%** for the ViT-B/32 baseline.
- Fine-grained token matching offers a useful alternative to cross-attention for retrieval. Keeping many token vectors in a production index, however, increases storage and matching cost compared with one vector per item.
