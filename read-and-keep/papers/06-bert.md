---
index: 06
date: 2026-12-07
category: representation
title: 'BERT'
authors: Jacob Devlin et al.
year: 2019
url: https://arxiv.org/abs/1810.04805
keywords:
- BERT
- bidirectional Transformer encoder
- contextual embeddings
- masked language modeling
- MLM
- next sentence prediction
- NSP
- 80-10-10 masking
- classification head
- CLS token
- fine-tuning
- sequence length scheduling
ideas:
- BERT pretrains a bidirectional Transformer encoder on unlabeled text, so each token representation uses both left and right context.
- The same pretrained encoder initializes different downstream models; a small task-specific output head is added and all parameters are fine-tuned on labeled data.
- For sequence classification, the final [CLS] representation feeds a classification head. Token-level tasks instead use the relevant token representations.
- Pretraining combines masked language modeling (MLM) and next sentence prediction (NSP) to learn contextual token representations and relationships between text spans.
takeaways:
- A bidirectional pretrained encoder can be adapted to many downstream tasks with a small task-specific head and end-to-end fine-tuning.
- Training mostly on short sequences, then finishing on long ones, reduces attention cost while learning longer positions.
notes:
- The pretraining objective is \(L=L_{\mathrm{MLM}}+L_{\mathrm{NSP}}\), the sum of mean cross-entropy losses for predicting selected original tokens and whether the second text span follows the first. NSP uses 50% true next spans and 50% random spans.
- MLM selects 15% of WordPiece token positions for prediction. Of those selected positions, 80% become [MASK], 10% become a random token, and 10% stay unchanged; all are still predicted from context.
- Pretraining uses Adam with learning rate 1e-4, batch size 256 sequences, and 1,000,000 steps. The learning rate warms up for 10,000 steps and then decays linearly; L2 weight decay is 0.01 and dropout is 0.1.
- Sequence length scheduling uses 128 tokens for 90% of pretraining steps, then 512 tokens for the final 10% to learn the longer positional embeddings at lower total attention cost.
---
