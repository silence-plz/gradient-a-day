---
index: 07
date: 2026-12-27
category: clip
title: 'Reproducible scaling laws for contrastive language-image learning'
short_title: Scaling laws for CLIP
authors: Mehdi Cherti et al.
year: 2023
url: https://arxiv.org/abs/2212.07143
keywords:
- OpenCLIP
- LAION
- scaling laws
- model scale
- dataset size
- samples seen
- compute
- bottlenecks
- linear probing
- fine-tuning
takeaways:
- ==Scaling bottlenecks== exist across model capacity, dataset size, and training duration.
---

## Key ideas & findings

- The study varies **model size**, **dataset size** (distinct image-text pairs available), and **samples seen** (training duration, including repeated examples) using OpenCLIP and LAION. ==More data may have little effect== if the model sees too few samples; more training may have little effect if the dataset is too small.
- Downstream error approximately follows a ==power law== with training compute on the best observed models: \(E = \beta C^{\alpha}\). The fitted trend covers zero-shot classification and retrieval, linear probing, and fine-tuning; it is an empirical fit, not a compute-optimal training recipe.
- Scaling gains depend on the ==task and training distribution==: LAION-trained OpenCLIP scales more strongly for retrieval, while OpenAI CLIP scales more strongly for zero-shot ImageNet classification. The paper proposes dataset differences as an explanation but does not causally isolate them.
- Gains can flatten when another dimension is fixed. In one control, simple data resampling performed comparably to full epoch-wise shuffling; this did not explain the observed scaling trends.
- Limits: sparse experiments at the largest scales, limited hyperparameter tuning, uncertain extrapolation under saturation, and no established compute-optimal allocation across model, data, and training duration.
