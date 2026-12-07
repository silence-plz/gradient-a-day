---
index: 07
date: 2026-12-07
category: decision
title: 'GLiNER'
authors: Urchade Zaratiana et al.
year: 2023
url: https://arxiv.org/abs/2311.08526
keywords:
- GLiNER
- open-type NER
- entity type embeddings
- span embeddings
- span matching
- DeBERTa-v3
- Pile-NER
- ChatGPT annotations
- entity type shuffling
- entity type dropping
- negative entity sampling
- biomedical NER
- binary cross-entropy
ideas:
- GLiNER treats open-type NER as matching text spans to embeddings of requested entity types, so the candidate labels can change at inference time.
- Step 1. Put the entity type names and input text into one sequence, separated by [ENT] and [SEP] tokens, and encode them together with a bidirectional Transformer (DeBERTa-v3 in the experiments).
- Step 2. Pass each [ENT] representation through a feedforward network; for each candidate text span, concatenate its start and end word vectors and pass them through another feedforward network.
- Step 3. Score each span/type pair with a dot product and sigmoid, then select the highest-scoring valid spans.
takeaways:
- A discriminative model can handle a non-fixed set of entity types by matching span embeddings to type embeddings instead of using a fixed-label decision head.
- Entity type shuffling and dropping are simple data augmentation techniques that help the model generalize across different type prompts.
notes:
- Training data is Pile-NER, built by Zhou et al. from Pile passages annotated with ChatGPT for open-ended entity spans and types. Biomedical NER datasets appear in zero-shot evaluation, not as the main training corpus.
- Training augmentation, step 1. Add negative entity type prompts sampled from other examples in the batch; the source data contains only types present in each passage.
- Training augmentation, step 2. Shuffle the order of entity type prompts and randomly drop some prompts, varying which and how many types the model sees. The paper reports that dropping improves out-of-domain F1 by 1.4 points; it does not isolate a shuffling gain.
- Use binary cross-entropy on positive and negative span/type pairs. Train with AdamW for up to 30,000 steps, 10% warmup then cosine decay; learning rates are 1e-5 for the pretrained backbone and 5e-5 for new layers.
---
