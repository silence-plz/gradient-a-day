Gaurav, let's do this properly. We will build a **Mini-CLIP from scratch and mathematically backpropagate through the entire architecture**, without treating any operation as a black box.

We'll cover even the normalization, softmax, temperature parameter, and the gradients of both encoders.

Instead of using 64-dimensional embeddings, I'll deliberately start with **2-dimensional embeddings**. Every matrix multiplication will be small enough to calculate by hand. The mathematics remains identical for 64, 768, or 2,560 dimensions.

# **1. Our Mini-CLIP architecture**

| Hyperparameter        | Value                           |
| --------------------- | ------------------------------- |
| Batch size            | 2                               |
| Image input dimension | 2                               |
| Text input dimension  | 2                               |
| Hidden dimension      | 2                               |
| Embedding dimension   | 2                               |
| Layers per encoder    | 2                               |
| Activation            | ReLU                            |
| Normalization         | L2                              |
| Loss                  | CLIP symmetric contrastive loss |
| Initial temperature   | 0.5                             |
| Optimizer             | SGD                             |

We have **25 trainable parameters** in total:

- Image encoder: 12 parameters.
- Text encoder: 12 parameters.
- Logit scale: 1 parameter.

Our goal is to calculate the gradient of every single one of these parameters.

# **Phase 1 — Complete forward pass**

## **Step 1: Prepare dummy training data**

Imagine the following two image-text pairs.

[One stylish red sneaker isolated on white](https://images.openai.com/static-rsc-4/-kArs9AkKjg1xQ6Zq4Z_FneZXTdiB-k0QBzaijWkSs-1GKPCBxyAshFQMGpIM0t7V2F9vTZmGI7hmh1VznzdfkcD1Zoq2cw9B3TdmAmlGPOlLbAi2u_YXu058dg8DHesozd00wmrhkHMSbjUvdTnUpo_IgaLaKHnFv-cvC1SgtqdzY3Dq1NDcDj2WYb671JB?purpose=inline)

**Pair 1:** Red shoe

[Fashion stylish ladies handbag blue on a white background](https://images.openai.com/static-rsc-4/D8Jo4X9Q0Wn6xuKIyzKnN11J_dWu38FDHiHZt1DqbQKgyjmdBM7kTUjlqH2fdqLIfECuX_aEdocIrciaQaYUVh3gDfcPYF4YE_J0wzckCbRpz8iZX5c3DP4eYokObAkzoYnWHBGs0d6OKTF_UPfmRPYaVS48QDvIpjg2PgFKfvMeJWDgIEwovABMB36l2HDu?purpose=inline)

**Pair 2:** Blue bag

Instead of actual pixels and token IDs, we represent our dummy inputs using two features each.

Image inputs:

\\[ X_I= \begin{bmatrix} 1&1\\\ 0&1 \end{bmatrix} \\]

Text inputs:

\\[ X_T= \begin{bmatrix} 1&0\\\ 1&1 \end{bmatrix} \\]

Each row represents one training example.

The first image matches the first text, and the second image matches the second text.

Our target matrix is therefore:

\\[ Y= \begin{bmatrix} 1&0\\\ 0&1 \end{bmatrix} \\]

## **Step 2: Image encoder — Layer 1**

The operation performed by our first linear layer is:

\\[ A_I=X_IW\_{I1}+b\_{I1} \\]

Initialize the weight and bias:

\\[ W\_{I1}= \begin{bmatrix} 2&0\\\ -1&1 \end{bmatrix} \qquad b\_{I1}=\begin{bmatrix}0&0\end{bmatrix} \\]

Forward computation:

\\[ A_I= \begin{bmatrix} 1&1\\\ 0&1 \end{bmatrix} \begin{bmatrix} 2&0\\\ -1&1 \end{bmatrix} \\]

Let's actually perform the multiplication.

\\[ A_I= \begin{bmatrix} 1(2)+1(-1)&1(0)+1(1)\\\ 0(2)+1(-1)&0(0)+1(1) \end{bmatrix} \\]

\\[ \boxed{ A_I= \begin{bmatrix} 1&1\\\ -1&1 \end{bmatrix} } \\]

Now apply ReLU:

\\[ H_I=\operatorname{ReLU}(A_I) \\]

\\[ \operatorname{ReLU}(x)=\max(0,x) \\]

\\[ \boxed{ H_I= \begin{bmatrix} 1&1\\\ 0&1 \end{bmatrix} } \\]

Remember that ReLU removed the negative value. This will become important when we backpropagate.

## **Step 3: Image encoder — Layer 2**

Our second layer performs:

\\[ Z_I=H_IW\_{I2}+b\_{I2} \\]

Initialize:

\\[ W\_{I2}= \begin{bmatrix} -1&7\\\ 4&-3 \end{bmatrix} \qquad b\_{I2}=\begin{bmatrix}0&0\end{bmatrix} \\]

Forward pass:

\\[ Z_I= \begin{bmatrix} 1&1\\\ 0&1 \end{bmatrix} \begin{bmatrix} -1&7\\\ 4&-3 \end{bmatrix} \\]

\\[ \boxed{ Z_I= \begin{bmatrix} 3&4\\\ 4&-3 \end{bmatrix} } \\]

These are our **unnormalized image embeddings**.

## **Step 4: Text encoder — Both layers**

The text encoder has its own independent weights.

First layer:

\\[ W\_{T1}= \begin{bmatrix} 1&-1\\\ 0&2 \end{bmatrix} \qquad b\_{T1}=[0,0] \\]

\\[ A_T=X_TW\_{T1}+b\_{T1} \\]

\\[ A_T= \begin{bmatrix} 1&0\\\ 1&1 \end{bmatrix} \begin{bmatrix} 1&-1\\\ 0&2 \end{bmatrix} \\]

\\[ A_T= \begin{bmatrix} 1&-1\\\ 1&1 \end{bmatrix} \\]

Apply ReLU:

\\[ \boxed{ H_T= \begin{bmatrix} 1&0\\\ 1&1 \end{bmatrix} } \\]

Second layer:

\\[ W\_{T2}= \begin{bmatrix} 4&3\\\ -1&-7 \end{bmatrix} \qquad b\_{T2}=[0,0] \\]

\\[ Z_T=H_TW\_{T2}+b\_{T2} \\]

\\[ Z_T= \begin{bmatrix} 1&0\\\ 1&1 \end{bmatrix} \begin{bmatrix} 4&3\\\ -1&-7 \end{bmatrix} \\]

\\[ \boxed{ Z_T= \begin{bmatrix} 4&3\\\ 3&-4 \end{bmatrix} } \\]

We now have unnormalized embeddings from both encoders.

## **Step 5: L2 normalization**

CLIP normalizes every embedding independently.

\\[ \hat z=\frac{z}{\\|z\\|\_2} \\]

For our first image embedding:

\\[ z=[3,4] \\]

\\[ \\|z\\|\_2=\sqrt{3^2+4^2}=5 \\]

Therefore:

\\[ \hat z=[0.6,0.8] \\]

Applying this to all four embeddings:

Image embeddings (I)

\\[ \begin{bmatrix} 0.6&0.8\\\ 0.8&-0.6 \end{bmatrix} \\]

Text embeddings (T)

\\[ \begin{bmatrix} 0.8&0.6\\\ 0.6&-0.8 \end{bmatrix} \\]

### **Our embedding space**

Image

Text

All normalized embeddings lie on a unit circle. Matching image-text pairs are close to each other.

## **Step 6: Calculate the similarity matrix**

Since our vectors are normalized, their dot products equal their cosine similarities.

\\[ C=IT^\top \\]

Notice the transpose:

\\[ C= \begin{bmatrix} 0.6&0.8\\\ 0.8&-0.6 \end{bmatrix} \begin{bmatrix} 0.8&0.6\\\ 0.6&-0.8 \end{bmatrix} \\]

For the first image and first text:

\\[ C\_{11}=0.6(0.8)+0.8(0.6)=0.96 \\]

The entire matrix:

\\[ \boxed{ C= \begin{bmatrix} 0.96&-0.28\\\ 0.28&0.96 \end{bmatrix} } \\]

### **Cosine similarity matrix**

Text 1

Text 2

Image 1

# **0.96**

Positive

# **-0.28**

Negative

Image 2

# **0.28**

Negative

# **0.96**

Positive

## **Step 7: Apply the learnable logit scale**

In CLIP, we typically maintain a learnable parameter \\(\alpha\\) such that:

\\[ s=e^\alpha=\frac{1}{\tau} \\]

Let's initialize:

\\[ \alpha=\ln(2) \\]

Therefore:

\\[ s=2,\qquad \tau=0.5 \\]

Our final logits are:

\\[ S=e^\alpha C \\]

\\[ \boxed{ S= \begin{bmatrix} 1.92&-0.56\\\ 0.56&1.92 \end{bmatrix} } \\]

This matrix is what we pass to our contrastive loss function.

# **Phase 2 — Calculate CLIP loss**

## **Step 8: Image-to-text softmax**

We apply softmax independently across each **row** of our logits matrix.

\\[ S= \begin{bmatrix} 1.92&-0.56\\\ 0.56&1.92 \end{bmatrix} \\]

For the first image:

\\[ P\_{11}= \frac{e^{1.92}}{e^{1.92}+e^{-0.56}} =0.922728 \\]

\\[ P\_{12}=1-0.922728=0.077272 \\]

Repeating this for the second image:

\\[ \boxed{ P^{I\rightarrow T}= \begin{bmatrix} 0.922728&0.077272\\\ 0.204240&0.795760 \end{bmatrix} } \\]

The image-to-text cross-entropy loss is:

\\[ L\_{I\rightarrow T} =-\frac{1}{2} \left[ \ln(0.922728)+\ln(0.795760) \right] \\]

\\[ \boxed{L\_{I\rightarrow T}=0.154440} \\]

## **Step 9: Text-to-image softmax**

This time, we apply softmax across each **column** of the same logits matrix.

\\[ \boxed{ P^{T\rightarrow I}= \begin{bmatrix} 0.795760&0.077272\\\ 0.204240&0.922728 \end{bmatrix} } \\]

The loss becomes:

\\[ L\_{T\rightarrow I} =-\frac{1}{2} \left[ \ln(0.795760)+\ln(0.922728) \right] \\]

\\[ \boxed{L\_{T\rightarrow I}=0.154440} \\]

Image → Text (Row-wise)

92.3%

7.7%

20.4%

79.6%

Each row sums to 1.

Text → Image (Column-wise)

79.6%

7.7%

20.4%

92.3%

Each column sums to 1.

Final symmetric CLIP loss

# **0.154440**

Our overall contrastive loss is:

\\[ \boxed{ L=\frac{L\_{I\rightarrow T}+L\_{T\rightarrow I}}{2} } \\]

The forward pass is now complete.

# **Phase 3 — Complete backward pass**

Now the interesting part begins.

For convenience, whenever I write \\(G_X\\), it means:

\\[ G_X=\frac{\partial L}{\partial X} \\]

In simple terms, how sensitive our final loss is to each element of matrix \\(X\\).

## **Step 10: Backpropagate through softmax and cross-entropy**

There is a beautiful result when we combine softmax and cross-entropy:

\\[ \frac{\partial L}{\partial S}=P-Y \\]

For one example, the derivation is:

\\[ L=-\ln\left(\frac{e^{s_y}}{\sum_j e^{s_j}}\right) \\]

Rearranging:

\\[ L=-s_y+\ln\left(\sum_j e^{s_j}\right) \\]

Differentiating with respect to any logit \\(s_k\\):

\\[ \frac{\partial L}{\partial s_k} =-\mathbb{1}\_{k=y}+ \frac{e^{s_k}}{\sum_j e^{s_j}} \\]

Therefore:

\\[ \boxed{\frac{\partial L}{\partial s_k}=p_k-y_k} \\]

### **Image-to-text loss gradient**

We divide by 2 because we have two training examples.

\\[ G_S^{I\rightarrow T} =\frac{P^{I\rightarrow T}-Y}{2} \\]

\\[ =\frac{1}{2} \left( \begin{bmatrix} 0.922728&0.077272\\\ 0.204240&0.795760 \end{bmatrix} - \begin{bmatrix} 1&0\\\ 0&1 \end{bmatrix} \right) \\]

\\[ \boxed{ G_S^{I\rightarrow T}= \begin{bmatrix} -0.038636&0.038636\\\ 0.102120&-0.102120 \end{bmatrix} } \\]

### **Text-to-image loss gradient**

Similarly:

\\[ G_S^{T\rightarrow I} =\frac{P^{T\rightarrow I}-Y}{2} \\]

\\[ \boxed{ G_S^{T\rightarrow I}= \begin{bmatrix} -0.102120&0.038636\\\ 0.102120&-0.038636 \end{bmatrix} } \\]

### **Combine both gradients**

Because our original loss was the average of the two directional losses:

\\[ G_S=\frac{ G_S^{I\rightarrow T}+G_S^{T\rightarrow I} }{2} \\]

\\[ \boxed{ G_S= \begin{bmatrix} -0.070378&0.038636\\\ 0.102120&-0.070378 \end{bmatrix} } \\]

### **Gradient of the loss with respect to logits**

Image 1

## **-0.070378**

Increase logit ↑

## **+0.038636**

Decrease logit ↓

Image 2

## **+0.102120**

Decrease logit ↓

## **-0.070378**

Increase logit ↑

Observe:

- Positive pairs have negative gradients. Gradient descent wants to increase their logits.
- Negative pairs have positive gradients. Gradient descent wants to decrease their logits.
- The harder negative pair has a larger gradient: \\(0.102120\\) versus \\(0.038636\\).

This is how contrastive learning automatically focuses more on confusing negatives.

## **Step 11: Backpropagate through the logit scale**

During the forward pass:

\\[ S=sC,\qquad s=e^\alpha \\]

There are two things to differentiate here: the similarity matrix and the trainable scale.

### **11.1 Gradient with respect to similarity matrix**

Since \\(S\_{ij}=sC\_{ij}\\):

\\[ G_C=sG_S \\]

\\[ G_C=2 \begin{bmatrix} -0.070378&0.038636\\\ 0.102120&-0.070378 \end{bmatrix} \\]

\\[ \boxed{ G_C= \begin{bmatrix} -0.140756&0.077272\\\ 0.204240&-0.140756 \end{bmatrix} } \\]

### **11.2 Gradient with respect to trainable temperature parameter**

Remember, \\(\alpha\\) is a single scalar that influences all four logits.

\\[ \frac{\partial S\_{ij}}{\partial\alpha} =e^\alpha C\_{ij}=S\_{ij} \\]

Therefore:

\\[ \frac{\partial L}{\partial\alpha} =\sum\_{i,j} \frac{\partial L}{\partial S\_{ij}} \frac{\partial S\_{ij}}{\partial\alpha} \\]

Substitute every element:

\\[ \begin{aligned} G\_\alpha={}&(-0.070378)(1.92)\\\ &+(0.038636)(-0.56)\\\ &+(0.102120)(0.56)\\\ &+(-0.070378)(1.92) \end{aligned} \\]

\\[ \boxed{G\_\alpha=-0.234701} \\]

We have calculated the gradient of our first trainable parameter!

## **Step 12: Backpropagate through the similarity matrix**

During the forward pass:

\\[ C=IT^\top \\]

This operation combines both encoders.

Consequently, the gradient must now split into two separate paths.

### **12.1 Gradient with respect to image embeddings**

The matrix calculus rule is:

\\[ \boxed{G_I=G_CT} \\]

Why? Consider a single element:

\\[ C\_{ij}=\sum_k I\_{ik}T\_{jk} \\]

Therefore:

\\[ \frac{\partial C\_{ij}}{\partial I\_{ik}}=T\_{jk} \\]

Applying the chain rule across all texts:

\\[ \frac{\partial L}{\partial I\_{ik}} =\sum_j G\_{C,ij}T\_{jk} \\]

That is simply matrix multiplication.

Let's compute it.

\\[ G_I= \begin{bmatrix} -0.140756&0.077272\\\ 0.204240&-0.140756 \end{bmatrix} \begin{bmatrix} 0.8&0.6\\\ 0.6&-0.8 \end{bmatrix} \\]

The first element:

\\[ G\_{I,11}=(-0.140756)(0.8)+(0.077272)(0.6) \\]

\\[ =-0.066242 \\]

Computing all elements:

\\[ \boxed{ G_I= \begin{bmatrix} -0.066242&-0.146272\\\ 0.078938&0.235149 \end{bmatrix} } \\]

### **12.2 Gradient with respect to text embeddings**

Similarly:

\\[ \boxed{G_T=G_C^\top I} \\]

\\[ G_T= \begin{bmatrix} -0.140756&0.204240\\\ 0.077272&-0.140756 \end{bmatrix} \begin{bmatrix} 0.6&0.8\\\ 0.8&-0.6 \end{bmatrix} \\]

\\[ \boxed{ G_T= \begin{bmatrix} 0.078938&-0.235149\\\ -0.066242&0.146272 \end{bmatrix} } \\]

**Important:** Every image embedding receives a gradient influenced by all text embeddings in the batch, and vice versa.

## **Step 13: Backpropagate through L2 normalization**

This is perhaps the most interesting mathematical operation in CLIP backpropagation.

In the forward pass:

\\[ u=\frac{z}{\\|z\\|} \\]

You might initially think the backward operation is simply dividing the gradient by the norm.

But that is incorrect because the denominator also depends on \\(z\\).

### **13.1 Derive the formula**

Let's write:

\\[ r=\\|z\\|=\sqrt{\sum_k z_k^2} \\]

\\[ u_j=\frac{z_j}{r} \\]

Differentiating with respect to \\(z_k\\):

\\[ \frac{\partial u_j}{\partial z_k} =\frac{\delta\_{jk}}{r} -\frac{z_jz_k}{r^3} \\]

Here, \\(\delta\_{jk}\\) is 1 when \\(j=k\\), and 0 otherwise.

In matrix form, the Jacobian is:

\\[ \frac{\partial u}{\partial z} =\frac{1}{r}(I_d-uu^\top) \\]

Here \\(I_d\\) denotes an identity matrix, not our image embedding matrix.

If the incoming gradient is \\(g\\), then:

\\[ \boxed{ G_z=\frac{g-u(u^\top g)}{\\|z\\|} } \\]

This is the formula we will use.

### **13.2 Apply it to our first image**

Our original embedding:

\\[ z= \begin{bmatrix}3\\\4\end{bmatrix} \\]

Normalized embedding:

\\[ u= \begin{bmatrix}0.6\\\0.8\end{bmatrix} \\]

Incoming gradient:

\\[ g= \begin{bmatrix} -0.066242\\\ -0.146272 \end{bmatrix} \\]

First, calculate the dot product:

\\[ u^\top g =0.6(-0.066242)+0.8(-0.146272) \\]

\\[ =-0.156762 \\]

Next:

\\[ u(u^\top g) = \begin{bmatrix} -0.094057\\\ -0.125410 \end{bmatrix} \\]

Subtract this component from the incoming gradient:

\\[ g-u(u^\top g) = \begin{bmatrix} 0.027816\\\ -0.020862 \end{bmatrix} \\]

Finally, divide by the original norm, 5:

\\[ \boxed{ G\_{z\_{I1}}= \begin{bmatrix} 0.005563\\\ -0.004172 \end{bmatrix} } \\]

### **What normalization does to gradients**

Normalization removes the radial component of a gradient. The remaining direction is perpendicular to the embedding and is then scaled by the inverse original norm.

Why does this happen?

If you change an unnormalized embedding from \\([3,4]\\) to \\([6,8]\\), its normalized embedding remains exactly the same.

The loss cannot be improved merely by scaling the original embedding along its own direction.

### **13.3 Apply the formula to all embeddings**

Repeating the same steps for the other three embeddings gives us:

**Image encoder:**

\\[ \boxed{ G\_{Z_I}= \begin{bmatrix} 0.005563&-0.004172\\\ 0.028258&0.037677 \end{bmatrix} } \\]

**Text encoder:**

\\[ \boxed{ G\_{Z_T}= \begin{bmatrix} 0.028258&-0.037677\\\ 0.005563&0.004172 \end{bmatrix} } \\]

Now the gradients have entered our two neural networks.

# **Phase 4 — Backpropagate through the image encoder**

## **Step 14: Image encoder — Layer 2**

During the forward pass:

\\[ Z_I=H_IW\_{I2}+b\_{I2} \\]

For any linear layer:

\\[ Z=XW+b \\]

There are three fundamental backpropagation rules:

| Gradient        | Formula                    |
| --------------- | -------------------------- |
| Weight gradient | \\(G_W=X^\top G_Z\\)       |
| Input gradient  | \\(G_X=G_ZW^\top\\)        |
| Bias gradient   | \\(G_b=\sum_i G\_{Z,i:}\\) |

These three formulas are used throughout neural networks.

### **14.1 Weight gradient**

\\[ G\_{W\_{I2}}=H_I^\top G\_{Z_I} \\]

\\[ = \begin{bmatrix} 1&0\\\ 1&1 \end{bmatrix} \begin{bmatrix} 0.005563&-0.004172\\\ 0.028258&0.037677 \end{bmatrix} \\]

\\[ \boxed{ G\_{W\_{I2}}= \begin{bmatrix} 0.005563&-0.004172\\\ 0.033821&0.033505 \end{bmatrix} } \\]

We have calculated the gradient of all four weights in layer 2.

### **14.2 Bias gradient**

A bias is shared across images in the batch, so we sum the gradients across rows.

\\[ G\_{b\_{I2}}= \begin{bmatrix} 0.005563+0.028258& -0.004172+0.037677 \end{bmatrix} \\]

\\[ \boxed{ G\_{b\_{I2}}= \begin{bmatrix} 0.033821&0.033505 \end{bmatrix} } \\]

### **14.3 Gradient with respect to hidden layer**

We also need to continue propagating the gradient to layer 1.

\\[ G\_{H_I}=G\_{Z_I}W\_{I2}^\top \\]

\\[ = \begin{bmatrix} 0.005563&-0.004172\\\ 0.028258&0.037677 \end{bmatrix} \begin{bmatrix} -1&4\\\ 7&-3 \end{bmatrix} \\]

\\[ \boxed{ G\_{H_I}= \begin{bmatrix} -0.034770&0.034770\\\ 0.235482&0 \end{bmatrix} } \\]

## **Step 15: Backpropagate through ReLU**

The derivative of ReLU is:

\\[ \operatorname{ReLU}'(x)= \begin{cases} 1&x>0\\\ 0&x<0 \end{cases} \\]

We need our saved values from the forward pass.

\\[ A_I= \begin{bmatrix} 1&1\\\ -1&1 \end{bmatrix} \\]

The ReLU derivative mask becomes:

\\[ M_I= \begin{bmatrix} 1&1\\\ 0&1 \end{bmatrix} \\]

Backpropagation:

\\[ G\_{A_I}=G\_{H_I}\odot M_I \\]

Here \\(\odot\\) represents element-wise multiplication.

### **ReLU gradient filtering**

Incoming gradient

-0.0348

0.0348

0.2355

0.0000

ReLU mask

1

1

0

1

Outgoing gradient

-0.0348

0.0348

0.0000

0.0000

The gradient 0.235482 is completely blocked because that neuron's preactivation was negative.

\\[ \boxed{ G\_{A_I}= \begin{bmatrix} -0.034770&0.034770\\\ 0&0 \end{bmatrix} } \\]

## **Step 16: Image encoder — Layer 1**

Our forward operation was:

\\[ A_I=X_IW\_{I1}+b\_{I1} \\]

### **16.1 Weight gradient**

\\[ G\_{W\_{I1}}=X_I^\top G\_{A_I} \\]

\\[ = \begin{bmatrix} 1&0\\\ 1&1 \end{bmatrix} \begin{bmatrix} -0.034770&0.034770\\\ 0&0 \end{bmatrix} \\]

\\[ \boxed{ G\_{W\_{I1}}= \begin{bmatrix} -0.034770&0.034770\\\ -0.034770&0.034770 \end{bmatrix} } \\]

### **16.2 Bias gradient**

\\[ G\_{b\_{I1}}=\sum_i G\_{A_I,i:} \\]

\\[ \boxed{ G\_{b\_{I1}}= \begin{bmatrix} -0.034770&0.034770 \end{bmatrix} } \\]

### **16.3 Gradient with respect to original image input**

Although our input is not trainable, we can still calculate its gradient.

\\[ G\_{X_I}=G\_{A_I}W\_{I1}^\top \\]

\\[ = \begin{bmatrix} -0.034770&0.034770\\\ 0&0 \end{bmatrix} \begin{bmatrix} 2&-1\\\ 0&1 \end{bmatrix} \\]

\\[ \boxed{ G\_{X_I}= \begin{bmatrix} -0.069539&0.069539\\\ 0&0 \end{bmatrix} } \\]

We have now backpropagated completely through the image encoder.

# **Phase 5 — Backpropagate through the text encoder**

We use exactly the same mathematics, but with independent text encoder weights.

## **Step 17: Text encoder — Layer 2**

Forward operation:

\\[ Z_T=H_TW\_{T2}+b\_{T2} \\]

Incoming gradient:

\\[ G\_{Z_T}= \begin{bmatrix} 0.028258&-0.037677\\\ 0.005563&0.004172 \end{bmatrix} \\]

### **17.1 Weight gradient**

\\[ G\_{W\_{T2}}=H_T^\top G\_{Z_T} \\]

\\[ = \begin{bmatrix} 1&1\\\ 0&1 \end{bmatrix} \begin{bmatrix} 0.028258&-0.037677\\\ 0.005563&0.004172 \end{bmatrix} \\]

\\[ \boxed{ G\_{W\_{T2}}= \begin{bmatrix} 0.033821&-0.033505\\\ 0.005563&0.004172 \end{bmatrix} } \\]

### **17.2 Bias gradient**

\\[ \boxed{ G\_{b\_{T2}}= \begin{bmatrix} 0.033821&-0.033505 \end{bmatrix} } \\]

### **17.3 Gradient with respect to hidden layer**

\\[ G\_{H_T}=G\_{Z_T}W\_{T2}^\top \\]

\\[ = \begin{bmatrix} 0.028258&-0.037677\\\ 0.005563&0.004172 \end{bmatrix} \begin{bmatrix} 4&-1\\\ 3&-7 \end{bmatrix} \\]

\\[ \boxed{ G\_{H_T}= \begin{bmatrix} 0&0.235482\\\ 0.034770&-0.034770 \end{bmatrix} } \\]

## **Step 18: Text encoder — ReLU backward**

Recall:

\\[ A_T= \begin{bmatrix} 1&-1\\\ 1&1 \end{bmatrix} \\]

ReLU derivative mask:

\\[ M_T= \begin{bmatrix} 1&0\\\ 1&1 \end{bmatrix} \\]

Therefore:

\\[ G\_{A_T}=G\_{H_T}\odot M_T \\]

\\[ \boxed{ G\_{A_T}= \begin{bmatrix} 0&0\\\ 0.034770&-0.034770 \end{bmatrix} } \\]

## **Step 19: Text encoder — Layer 1**

### **19.1 Weight gradient**

\\[ G\_{W\_{T1}}=X_T^\top G\_{A_T} \\]

\\[ = \begin{bmatrix} 1&1\\\ 0&1 \end{bmatrix} \begin{bmatrix} 0&0\\\ 0.034770&-0.034770 \end{bmatrix} \\]

\\[ \boxed{ G\_{W\_{T1}}= \begin{bmatrix} 0.034770&-0.034770\\\ 0.034770&-0.034770 \end{bmatrix} } \\]

### **19.2 Bias gradient**

\\[ \boxed{ G\_{b\_{T1}}= \begin{bmatrix} 0.034770&-0.034770 \end{bmatrix} } \\]

### **19.3 Original text input gradient**

\\[ G\_{X_T}=G\_{A_T}W\_{T1}^\top \\]

\\[ = \begin{bmatrix} 0&0\\\ 0.034770&-0.034770 \end{bmatrix} \begin{bmatrix} 1&0\\\ -1&2 \end{bmatrix} \\]

\\[ \boxed{ G\_{X_T}= \begin{bmatrix} 0&0\\\ 0.069539&-0.069539 \end{bmatrix} } \\]

Our entire backward pass is now complete.

# **Phase 6 — Update parameters**

## **Step 20: Perform one SGD optimizer step**

Let's choose a learning rate:

\\[ \eta=0.1 \\]

SGD performs:

\\[ \theta\_{\text{new}}= \theta\_{\text{old}} -\eta\frac{\partial L}{\partial\theta} \\]

For example, let's update the image encoder's first weight matrix.

Original weight:

\\[ W\_{I1}= \begin{bmatrix} 2&0\\\ -1&1 \end{bmatrix} \\]

Gradient:

\\[ G\_{W\_{I1}}= \begin{bmatrix} -0.034770&0.034770\\\ -0.034770&0.034770 \end{bmatrix} \\]

Update:

\\[ W\_{I1}^{\text{new}}= \begin{bmatrix} 2&0\\\ -1&1 \end{bmatrix} -0.1 \begin{bmatrix} -0.034770&0.034770\\\ -0.034770&0.034770 \end{bmatrix} \\]

\\[ \boxed{ W\_{I1}^{\text{new}}= \begin{bmatrix} 2.003477&-0.003477\\\ -0.996523&0.996523 \end{bmatrix} } \\]

Similarly, we update every weight and bias in both encoders.

The trainable logit scale parameter also changes:

\\[ \alpha\_{\text{new}} =\ln(2)-0.1(-0.234701) \\]

\\[ \alpha\_{\text{new}}=0.716617 \\]

\\[ s\_{\text{new}}=e^{0.716617}=2.047495 \\]

## **Step 21: Verify whether learning actually happened**

Using all 25 updated parameters, I numerically recomputed the forward pass.

## **Result after one training step**

Original loss

# **0.154440**

Updated loss

# **0.146846**

↓ 4.92%

Before update

0.154440

After update

0.146846

The loss decreased, which is a successful result for this training step.

# **7. Final gradient cheat sheet**

These are all 25 trainable parameter gradients we calculated.

| Parameter     | Shape  | Gradient                                                               |
| ------------- | ------ | ---------------------------------------------------------------------- |
| \\(W\_{I1}\\) | 2 × 2  | \\(\begin{bmatrix}-.034770&.034770\\\\-.034770&.034770\end{bmatrix}\\) |
| \\(b\_{I1}\\) | 2      | \\([-.034770,.034770]\\)                                               |
| \\(W\_{I2}\\) | 2 × 2  | \\(\begin{bmatrix}.005563&-.004172\\\\.033821&.033505\end{bmatrix}\\)  |
| \\(b\_{I2}\\) | 2      | \\([.033821,.033505]\\)                                                |
| \\(W\_{T1}\\) | 2 × 2  | \\(\begin{bmatrix}.034770&-.034770\\\\.034770&-.034770\end{bmatrix}\\) |
| \\(b\_{T1}\\) | 2      | \\([.034770,-.034770]\\)                                               |
| \\(W\_{T2}\\) | 2 × 2  | \\(\begin{bmatrix}.033821&-.033505\\\\.005563&.004172\end{bmatrix}\\)  |
| \\(b\_{T2}\\) | 2      | \\([.033821,-.033505]\\)                                               |
| \\(\alpha\\)  | Scalar | \\(-.234701\\)                                                         |

# **8. The seven mathematical rules to remember**

You can backpropagate through our entire Mini-CLIP using these rules alone.

| Operation                  | Backward rule                                                   |
| -------------------------- | --------------------------------------------------------------- |
| Symmetric contrastive loss | \\(\displaystyle G_S=\frac{P\_{\rm row}+P\_{\rm col}-2Y}{2N}\\) |
| Logit scaling              | \\(G_C=e^\alpha G_S\\)                                          |
| Learnable logit scale      | \\(G\_\alpha=\sum\_{ij}G\_{S,ij}S\_{ij}\\)                      |
| Similarity matrix          | \\(G_I=G_CT,\quad G_T=G_C^\top I\\)                             |
| L2 normalization           | \\(\displaystyle G_z=\frac{g-u(u^\top g)}{\\\|z\\\|}\\)         |
| Linear layer               | \\(G_W=X^\top G_Z,\quad G_X=G_ZW^\top\\)                        |
| Bias and ReLU              | \\(G_b=\sum_i G\_{Z,i:},\quad G_A=G_H\odot\mathbb{1}\_{A>0}\\)  |

The example deliberately uses two-dimensional inputs and embeddings, hand-selected initial weights, a two-example batch and plain SGD. The displayed numbers are rounded to six decimal places. Real CLIP architectures have more complex encoders, but the contrastive loss, similarity matrix and normalization mathematics remain the same.

**We have successfully trained a miniature CLIP for one complete forward pass, backward pass and optimizer step.**