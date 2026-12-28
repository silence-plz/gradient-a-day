---
title: Anatomy of a GPU: opening up the NVIDIA H100
date: 2026-12-27
topic: gpu
author: Gaurav K
image: assets/anatomy-of-gpu/h100-cover-v2.png
summary: Follow a PyTorch operation through an H100: from thread blocks and streaming multiprocessors to registers, Tensor Cores, HBM and the links outside the chip.
---

What happens inside a GPU after a line of PyTorch runs? A tensor operation looks small in Python, yet it can involve millions of threads, thousands of arithmetic units, several kinds of memory, and a launch from the CPU. To make that concrete, we will open up one reference device: the **NVIDIA H100 SXM**, built from the Hopper architecture.

Our route is physical first and computational second. We will move from the package to the chip, from the chip to a streaming multiprocessor, and finally follow an addition kernel through the machine. The cover illustration shows the idea of a compute die beside memory stacks; the diagrams below are **schematics, not die photographs or physical floorplans**.

> The useful mental model: a GPU is a machine for keeping many independent pieces of work in flight while moving their data through a hierarchy of increasingly local storage.

# 1. Start with the package, not the “CUDA cores”

The H100 SXM is more than a compute die. Its package places the GH100 processor beside **five HBM3 memory stacks**. HBM is the large, high-bandwidth memory that holds model weights, activations, and output tensors while work runs on the device. It is physically separate from the processor die, even though both are in the GPU package.

The processor die itself contains execution units, scheduling logic, register files, caches, an on-chip network, memory controllers, and interfaces to the outside world. Those pieces matter because computation stalls if its operands cannot arrive in time. An impressive arithmetic count alone does not tell us how fast a real workload will run.

We will use the shipping **H100 SXM5** configuration throughout. The *full GH100 design* is larger, and the H100 PCIe product enables a different number of units. NVIDIA's [Hopper architecture overview](https://developer.nvidia.com/blog/nvidia-hopper-architecture-in-depth/) lists the distinction explicitly.

| Hardware | Full GH100 design | H100 SXM5 |
| --- | ---: | ---: |
| GPCs | 8 | 8 |
| TPCs | 72 | 66 |
| Streaming multiprocessors | 144 | 132 |
| FP32 CUDA cores | 18,432 | 16,896 |
| Tensor Cores | 576 | 528 |
| L2 cache | 60 MB | 50 MB |
| HBM stacks | 6 supported | 5 enabled |

Those counts multiply cleanly: each enabled TPC contains **two SMs**; each H100 SM has **128 FP32 lanes** and **four fourth-generation Tensor Cores**. Thus 66 × 2 = 132 SMs, 132 × 128 = 16,896 FP32 lanes, and 132 × 4 = 528 Tensor Cores. The unenabled portions are a normal product configuration detail; the diagram is not a claim about which particular blocks are disabled on a physical die.

![Schematic hierarchy from one H100 SXM GPU through GPCs and TPCs to SMs](assets/anatomy-of-gpu/hierarchy.svg)

## What are GPCs and TPCs for?

A **GPC**, or Graphics Processing Cluster, groups several **TPCs**, or Texture Processing Clusters. A TPC groups two SMs and other supporting hardware. These layers help organize placement, routing, and graphics-related resources. They are real hardware groupings, but ordinary CUDA kernels are usually reasoned about in terms of grids, blocks, warps, SMs, and memory rather than by manually assigning work to TPCs.

For AI engineering, the **SM is the central unit to understand**. It is where thread blocks live and where their instructions are scheduled. Hopper also exposes *thread block clusters*: a group of blocks that can cooperate across nearby SMs through distributed shared memory. That feature matters for advanced kernels, but you do not need it to understand a basic PyTorch addition.

# 2. How a program maps onto the hardware

A CUDA kernel is a function executed in parallel. A launch defines a **grid** of thread blocks. Each block contains threads; the hardware partitions threads into **warps of 32**. An SM receives one or more blocks, keeps several warps resident if resources allow, and chooses ready warps to issue instructions.

This is why “one CUDA core per thread” is the wrong picture. A CUDA thread is a logical stream of instructions. An FP32 unit is physical arithmetic hardware. The SM schedules many more logical threads than it has FP32 units, and those threads take turns using the pipelines. When one warp waits for data, the SM can issue work from another ready warp. This latency-hiding mechanism works only if enough independent work is available.

The H100 can have **up to 64 resident warps**, or 2,048 threads, per SM, subject to register, shared-memory, block-count, and other limits. That is a capacity limit, not a promise that every kernel reaches it or that maximum occupancy always means maximum speed. The [Hopper tuning guide](https://docs.nvidia.com/cuda/archive/12.9.2/hopper-tuning-guide/index.html) gives the limits and explains the resource trade-offs.

# 3. Open up one streaming multiprocessor

An SM is a small parallel processor with control, execution, and local-storage resources. A useful schematic is:

![Schematic of warp schedulers, registers, execution paths and local storage inside an H100 SM](assets/anatomy-of-gpu/sm-anatomy.svg)

## Scheduling and execution

**Warp schedulers** choose ready warps and issue their instructions. They do not create new arithmetic; they keep the available pipelines occupied. Instruction dependencies and memory latency determine whether a warp is ready.

The **FP32 CUDA cores** handle ordinary scalar floating-point work such as elementwise addition. Separate integer and special-function paths serve other instruction types. The **load/store units** move values between registers and the memory hierarchy. For a simple addition, loads, one arithmetic operation, and a store are the essential path.

**Tensor Cores** accelerate matrix multiply-accumulate operations. They are a different path from the ordinary FP32 lanes: a matrix multiplication written through a supported library can use Tensor Cores, while an elementwise A + B kernel generally does not. Hopper's Tensor Cores support several precision modes, including FP8; NVIDIA's *Transformer Engine* combines hardware support with precision-selection and scaling techniques. It is not an extra bank of general-purpose “CUDA cores.” See NVIDIA's [architecture discussion](https://developer.nvidia.com/blog/nvidia-hopper-architecture-in-depth/) for the supported modes.

Hopper also has **Tensor Memory Accelerator (TMA)** machinery for asynchronous movement of tensor tiles between global and shared memory. TMA reduces the address-generation burden on threads and lets an optimized kernel overlap copying with useful work. It does not mean every load automatically uses TMA; kernels must use the relevant mechanism.

## The registers are local, and that changes everything

Each H100 SM has **65,536 32-bit registers**, which is **256 KiB** of register storage. Across 132 SMs that is 33,792 KiB, or about 33 MiB, but it is *not one shared 33 MiB register pool*. Threads scheduled on one SM consume that SM's registers. If each thread needs many registers, fewer blocks or warps may fit at the same time.

For example, 256 threads using 64 registers each would request roughly 16,384 registers for the block before allocation granularity and other limits. Four such blocks would nominally consume the SM's entire 65,536-register file. This is only an illustration: actual occupancy also depends on shared memory, thread limits, and register-allocation rules. The important idea is that **register pressure can reduce the number of resident warps** and therefore the SM's ability to hide latency.

The SM also has a **256 KB combined L1/texture-cache and shared-memory subsystem**. Shared memory is programmer-managed, block-visible storage for staging and reusing data; L1 is a cache. The shared-memory carveout can reach **228 KB per SM**, but 256 KB is the combined subsystem capacity, *not* 256 KB of separately allocatable shared memory. A single block can address at most 227 KB because CUDA reserves some capacity. The [Hopper tuning guide](https://docs.nvidia.com/cuda/archive/12.9.2/hopper-tuning-guide/index.html) documents those distinctions.

# 4. Follow the data: registers, caches, HBM

![Schematic of registers, L1 and shared memory, L2, HBM, PCIe and NVLink](assets/anatomy-of-gpu/memory-paths.svg)

| Storage | H100 SXM capacity | Where it matters |
| --- | --- | --- |
| Registers | 256 KiB per SM | Live operands and intermediates for threads on that SM |
| L1 / shared subsystem | 256 KB combined per SM; up to 228 KB shared | Local caching or deliberate tile reuse |
| L2 cache | 50 MB across the GPU | Shared cache between SMs and HBM |
| HBM3 | 80 GB in five stacks | Large device memory for tensors and weights |

This table is a **scope map** as much as a size map. Registers and shared memory are local to an SM; they cannot simply be summed into a freely addressable pool for the whole GPU. L2 and HBM are device-wide resources, though access travels through the chip's network and controllers. HBM is large but farther from execution than registers and on-chip cache.

The H100 SXM's advertised HBM bandwidth is **3.35 TB/s peak** in NVIDIA's [H100 datasheet](https://resources.nvidia.com/en-us-gpu-resources/h100-datasheet-24306). That is a hardware specification, not the measured throughput of a particular kernel. Cache hits, access patterns, contention, instruction mix, and launch overhead all affect the observed rate.

## What sits between an SM and an HBM stack?

The simple arrow in the diagram hides an important part of the chip: SM requests travel through an **on-chip interconnect** toward distributed L2 cache slices and memory controllers. The H100 SXM enables **ten 512-bit memory controllers** for its five HBM stacks. L2 is presented to CUDA programs as a GPU-wide cache, even though it is physically partitioned. The network and controllers let many SMs make progress concurrently, but they are shared resources; traffic from one SM can compete with traffic from others.

When nearby threads access adjacent addresses, the memory system can combine their requests efficiently. A badly strided access can require more transactions for the same useful bytes. This is why layout and **memory coalescing** often matter as much as raw arithmetic counts.

# 5. Three different links, three different jobs

It is easy to call every transfer “GPU bandwidth” and lose the actual bottleneck. Keep these paths separate:

| Connection | What it connects | H100 SXM headline rate |
| --- | --- | --- |
| HBM interface | GPU processor ↔ its package memory | 3.35 TB/s peak |
| PCIe Gen 5 ×16 | Host system ↔ GPU | 64 GB/s peak in each direction; 128 GB/s combined |
| Fourth-generation NVLink | GPU ↔ other linked GPUs | Up to 900 GB/s aggregate bidirectional |

The PCIe and NVLink figures come from NVIDIA's [Hopper architecture overview](https://developer.nvidia.com/blog/nvidia-hopper-architecture-in-depth/). These rates have different definitions and topologies; the NVLink number is a total GPU I/O figure, not a guarantee for any one GPU pair.

When you call model.cuda(), model parameters usually travel from system memory to device memory through a host-device connection. After the weights and inputs are resident on the H100, subsequent layers can read them through **HBM, L2, and SM-local storage** without fetching every weight over PCIe again. NVLink becomes relevant when work or data spans multiple GPUs. Moving a model once and reusing it repeatedly is therefore very different from transferring it for every operation.

# 6. Walk one million additions through the chip

Suppose A and B each contain one million 32-bit floating-point values already on the GPU, and we run:

```python
C = A + B
```

Here is the simplified chain:

1. **Launch.** PyTorch dispatches an elementwise kernel from the host. The GPU receives a grid of blocks.
2. **Placement.** Available SMs take blocks. Within an SM, their threads are organized into 32-thread warps.
3. **Loads.** Threads request elements from A and B. Values may be served by cache or fetched from HBM, then arrive in registers.
4. **Addition.** FP32 arithmetic units add corresponding values. Other ready warps can run while a warp waits for data.
5. **Store.** Threads write the result C through the memory hierarchy to device memory.

The full arrays never have to fit in registers. Each thread works on a small portion, and the GPU streams through the rest.

There is also a useful rough calculation. Reading A and B and writing C once costs at least **12 bytes per element**, or about **12 MB** for one million elements, ignoring cache effects and extra traffic. At an idealized 3.35 TB/s, the data-transfer-only lower bound is about **3.6 microseconds**. Real end-to-end time is higher because bandwidth is not perfectly attained and the operation also has launch, scheduling, allocation, and instruction costs. The calculation tells us why this operation tends to be **memory-bandwidth sensitive**: one addition does very little work for the bytes it moves.

Now compare a matrix multiplication. It loads tiles of both inputs, reuses those values for many multiply-accumulate operations, and can use Tensor Cores for supported shapes and dtypes. The same GPU therefore has very different performance behavior for A + B and for a large matrix product. The hardware has not changed; **arithmetic intensity and data reuse** have.

# 7. Inspect the H100 you actually have

The counts above describe the standard H100 SXM reference. Run this on your machine before assuming that your device is identical:

```python
import torch

assert torch.cuda.is_available(), "A CUDA device is required"
p = torch.cuda.get_device_properties(0)

print("Device:", p.name)
print("Compute capability:", f"{p.major}.{p.minor}")
print("Visible SMs:", p.multi_processor_count)
print("Visible memory (GiB):", round(p.total_memory / 2**30, 2))
print("Warp size:", p.warp_size)
```

The standard H100 SXM is compute capability **9.0** with **132 SMs**. A different H100 form factor, a partitioned device, or another GPU model can report different resources. The code reports what CUDA sees; it does not expose the internal physical placement of GPCs or TPCs. You can also use the following for a system-level view:

```bash
nvidia-smi -q
```

## Four questions to test the model

1. **What schedules CUDA thread instructions?** The SM, through its warp scheduling hardware.
2. **How many SMs are in an enabled H100 TPC?** Two.
3. **Can a block on one SM borrow free registers from another SM?** No; register files are local.
4. **Do resident model weights cross PCIe before every layer?** No; they are read from device memory and caches while they remain resident.

# The picture to keep

The H100 SXM has **132 SMs** arranged beneath GPC and TPC groupings. Each SM schedules warps and combines arithmetic pipelines, four Tensor Cores, registers, and configurable L1/shared-memory space. A **50 MB L2** and **80 GB of HBM3** serve the whole GPU. PCIe reaches the host; NVLink connects GPUs. These are different resources with different scopes, costs, and jobs.

When a kernel feels unexpectedly slow, ask three questions: **Where does its data live? How much can it reuse? Are enough independent warps ready while it waits?** Those questions lead naturally from the hardware diagram to useful performance reasoning.

## Sources

- [NVIDIA Hopper Architecture In-Depth](https://developer.nvidia.com/blog/nvidia-hopper-architecture-in-depth/) — GH100 and H100 SXM unit counts, hardware organization, memory, and links.
- [NVIDIA Hopper Tuning Guide](https://docs.nvidia.com/cuda/archive/12.9.2/hopper-tuning-guide/index.html) — SM limits, shared-memory carveout, thread block clusters, and TMA.
- [NVIDIA H100 Tensor Core GPU datasheet](https://resources.nvidia.com/en-us-gpu-resources/h100-datasheet-24306) — shipping H100 SXM memory and bandwidth specifications.
