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
- The teacher's relative probabilities for incorrect classes reveal class similarities called **dark knowledge**; one-hot hard labels do not carry this information.
- Apply a higher softmax temperature to both teacher and student during distillation to expose the smaller probabilities, then use temperature 1 for student inference.
takeaways:
- Scale soft loss by T² to offset shrinking gradients.
- Teacher probabilities for wrong classes carry dark knowledge.
- Blend losses as (1 − α) L_hard + α T² L_soft.
notes:
- **Temperature-scaled softmax:** \[p_i(T)=\frac{\exp(z_i/T)}{\sum_j \exp(z_j/T)}\] Higher \(T\) exposes relative probabilities; as \(T\) approaches zero, it concentrates on the highest-logit class. Intermediate temperatures can work best for very small students.
- **Training objective.** Blend cross-entropy against the true label at \(T=1\) with cross-entropy against the teacher's soft targets at \(T>1\): \[L=(1-\alpha)L_{\mathrm{hard}}+\alpha T^2L_{\mathrm{soft}}\] Here \(\alpha\) is a convenient notation for the soft-loss weight.
- At high \(T\), the soft-target gradient is approximately proportional to \(1/T^2\). The **\(T^2\) correction** keeps its contribution roughly comparable to the hard-label loss as temperature changes.
- In speech recognition, one distilled model matched the 10-model ensemble's 10.7% word error rate, while improving over the 10.9% single-model baseline; this is an experimental result, not a guarantee for every task.
---
