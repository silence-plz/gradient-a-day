---
index: 09
date: 2026-12-08
category: decision
title: 'On Calibration of Modern Neural Networks'
authors: Chuan Guo, Geoff Pleiss, Yu Sun, and Kilian Q. Weinberger
year: 2017
url: https://arxiv.org/abs/1706.04599
keywords:
- confidence calibration
- expected calibration error
- ECE
- reliability diagram
- overconfidence
- depth
- width
- batch normalization
- weight decay
- L2 regularization
- histogram binning
- isotonic regression
- Platt scaling
- matrix scaling
- temperature scaling
ideas:
- A calibrated classifier's confidence matches its empirical correctness rate; among predictions made with 90% confidence, about 90% should be correct.
- Across the paper's experiments, increasing depth or width lowered classification error but raised expected calibration error (ECE). Adding batch normalization slightly improved accuracy while worsening calibration.
- Increasing weight decay, an L2 regularizer, improved calibration even beyond the amount that optimized classification accuracy.
- The paper compares histogram binning, isotonic regression, Platt scaling, matrix scaling, and temperature scaling; a single learned temperature is often the most effective practical method.
takeaways:
- Temperature scaling improves confidence calibration without changing accuracy.
- Higher classification accuracy does not guarantee reliable probabilities.
notes:
- Calibration is measured with reliability diagrams and ECE, which compares average confidence with accuracy in confidence bins.
- Deeper and wider ResNets became more accurate but more miscalibrated; batch normalization showed a similar accuracy/calibration tradeoff in a ConvNet. Stronger weight decay improved calibration, though the best setting for accuracy differed.
- Calibration methods are fitted after training on a held-out validation set. Histogram binning and isotonic regression remap probabilities; Platt scaling transforms logits, while matrix scaling is a multiclass extension.
- **Temperature scaling** fits one positive scalar \(T\) by minimizing validation negative log likelihood, then predicts with \(\operatorname{softmax}(z/T)\). Dividing every logit by the same positive \(T\) preserves the argmax, so class predictions and accuracy stay fixed while confidence changes.
---
