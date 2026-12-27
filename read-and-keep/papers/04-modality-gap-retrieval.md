---
index: 04
date: 2026-12-24
category: clip
title: Why Closing the Modality Gap Hurts Cross-Modal Retrieval
authors: Congwen Liang et al.
year: 2026
url: https://arxiv.org/abs/2612.33336
keywords:
- modality gap
- Angle-OT
- axial bias
- lateral bias
- hubness
- query centering
- covariance transport
- cross-modal retrieval
takeaways:
- ==Closing the modality gap== can activate generic hubs and hurt cross-modal retrieval.
- ==Axial and lateral bias== explain why angle calibration needs query centering.
---

## Key ideas & findings

### Why a smaller gap can hurt

- Write each query as its mean plus a residual: \(q_i=\mu_Q+\epsilon_i\). Then cosine ranking against collection item \(c_j\) contains a query-specific term and a shared item bonus: \(q_i^\top c_j=\epsilon_i^\top c_j+\mu_Q^\top c_j\).
- The mean bonus splits into ==axial bias== along the collection mean and ==lateral bias== across it. As the mean-to-mean angle shrinks, axial-bias variance grows with \(\cos^2\theta\), repeatedly promoting central, generic items across unrelated queries.
- Moving uncentered queries to \(90^\circ\) eliminates axial bias but leaves lateral bias. ==Subtracting the query mean==, \(\epsilon_i=q_i-\mu_Q\), removes both mean-based terms before normalization.
- In the paper's 15 text-to-image settings, rotating query and collection means into alignment lowers average Recall@10 from **50.94% to 41.36%**. Centering queries at \(90^\circ\) instead raises it to **55.54%**.

### Why zero bias is not the target

- A fixed right angle is not generally optimal for top-K ranking: high-centrality items can be truly relevant, and extreme distractor scores depend on the encoder and collection.
- The paper steers centered query residuals toward a setting-specific angle, schematically \(q_i'=\operatorname{normalize}(\sin\theta^*\,\tilde\epsilon_i+\cos\theta^*\,e_1)\). Its reported optimal angles range from **75° to 101°**.
- Even at a good angle, ==anisotropic query covariance== can give items aligned with high-variance directions an unfair chance of entering the top ranks.

### Angle-OT

- **Stage 1:** Center and steer queries to an optimal polar angle; the full method can retain part of the query mean when it carries useful sub-domain information.
- **Stage 2:** Use rotation-free optimal transport to calibrate query covariance, damping overactive directions or restoring compressed visual-query spread.
- Both corrections are folded into one normalized query vector at inference time; the pretrained encoders and collection index stay unchanged.
- Across the evaluated settings, Angle-OT improves average text-to-image and image-to-text Recall@10 by **4.53** and **2.80** points, respectively.

### Limit to remember

- This is a retrieval result about ranking under the evaluated encoders and collections, not a claim that modality separation is always desirable for every task. Calibration also cannot recover semantic cues absent from a query embedding.
