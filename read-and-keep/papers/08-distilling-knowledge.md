---
index: 08
date: 2026-12-08
category: distillation
title: 'Distilling the Knowledge in a Neural Network'
authors: Geoffrey Hinton, Oriol Vinyals, and Jeff Dean
year: 2015
url: https://arxiv.org/abs/1503.02531
keywords:
- knowledge distillation
- teacher-student learning
- ensemble compression
- dark knowledge
- soft targets
- hard labels
- temperature scaling
- T-squared correction
- MNIST
- speech recognition
ideas:
- Train a smaller student to reproduce the class probability distribution of a large teacher or ensemble, transferring much of its predictive behavior into one deployable model.
- The teacher's relative probabilities for incorrect classes reveal class similarities often called dark knowledge; one-hot hard labels do not carry this information.
- Apply a higher softmax temperature to both teacher and student during distillation to expose the smaller probabilities, then use temperature 1 for student inference.
takeaways:
- Multiply the soft-target loss by T² because its gradients shrink approximately as 1/T² at high temperature.
- Dark knowledge lies in the teacher's probabilities for classes beyond the correct answer.
- Combine the losses as L = (1 − α) L_hard + α T² L_soft, with the hard loss at temperature 1 and the soft loss at temperature T.
notes:
- Temperature-scaled softmax is p_i(T) = exp(z_i/T) / sum_j exp(z_j/T). Higher T softens the distribution and exposes relative probabilities; as T approaches zero it concentrates on the highest-logit class. For very small students, the paper finds intermediate temperatures can work best.
- L_hard is cross-entropy against the true label using student probabilities at T = 1. L_soft is cross-entropy against the teacher's softened distribution using teacher and student probabilities at the same T. The paper describes weighting these losses; α is a convenient notation for the soft-loss weight.
- At high T, the soft-target gradient with respect to a student logit is approximately proportional to 1/T². Multiplying L_soft by T² keeps its contribution roughly comparable to the hard-label loss as T changes.
- In speech recognition, one distilled model matched the 10-model ensemble's 10.7% word error rate, while improving over the 10.9% single-model baseline; this is an experimental result, not a guarantee for every task.
---
