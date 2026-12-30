---
index: 08
date: 2026-12-30
category: clip
title: 'EVA-CLIP: Improved Training Techniques for CLIP at Scale'
short_title: EVA-CLIP
authors: Quan Sun et al.
year: 2023
url: https://arxiv.org/abs/2303.15389
keywords:
- EVA-01
- EVA-02
- masked feature distillation
- vision encoder initialization
- LAMB optimizer
- layer-wise learning rate decay
- asymmetric learning rates
- image token masking
- flash attention
- sample efficiency
- catalog images
takeaways:
- ==Independent vision and text encoder scaling==.
- ==Different learning rates== for both towers.
- ==Masked feature distillation== on catalogue images.
---

## Key ideas & findings

### Model architecture

![EVA masked feature pretraining initializes the image encoder; pretrained CLIP text weights initialize the text encoder; paired embeddings train with contrastive loss](assets/eva-clip-architecture.svg)

- ==EVA initializes the vision tower== after learning to predict masked image features from a CLIP vision teacher. The text tower starts from **OpenAI CLIP or OpenCLIP weights**, depending on the model; it is not pretrained EVA.
- The two encoders are then trained on image-text pairs with a **CLIP-style contrastive objective**. The contribution is a better training recipe, not a new alignment loss.

### Training recipe

- **LAMB** supports large-batch optimization. The paper also uses **different learning rates and layer-wise decay** for the vision and text towers, plus gradient checkpointing, ZeRO, and flash attention to control memory and time.
- Following FLIP, training randomly masks **50% of image tokens**. In the paper's base-model ablation this roughly halves training time, with a **0.7-point ImageNet zero-shot accuracy drop** at the same samples seen; it can enable a larger batch at the same memory budget.
- Better **data composition** matters too: the authors combine LAION and COYO image-text pairs in Merged-2B, and report faster convergence in their ablation.

### What to remember

- ==Strong pretrained initialization== improves sample efficiency and stabilizes large CLIP training. A smaller EVA-02-CLIP-L/14+ reaches **80.4% ImageNet zero-shot top-1** in the paper's setting; model size alone is not the whole answer.
- Retrieval may need a ==stronger text tower==: the authors connect weaker large-model retrieval to text-encoder capacity and samples seen, then improve it with a larger text encoder and more training.
- When performance stalls, test **representation initialization, data composition, and optimization** before assuming a larger model or a new loss is necessary. The paper still trains with contrastive alignment.

## Application ideas

- **Independent vision-text scaling:** tune vision and text tower capacities and training rates separately for the downstream retrieval task, rather than enlarging both together.
- **Catalog-image experiment:** pretrain a vision encoder by predicting masked teacher features on unlabeled product images, then use those weights to initialize image-text contrastive training. This adapts EVA's masked feature distillation idea; **the paper does not report this catalog-specific experiment**.
