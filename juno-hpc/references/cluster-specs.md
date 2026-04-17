# Juno Cluster Specs

## Table of Contents
- [Overall specs](#overall-specs)
- [Node types](#node-types)
- [GPU partitions detail](#gpu-partitions-detail)
- [Scheduling algorithm](#scheduling-algorithm)

## Overall Specs

- 6,600 cores, 104 nodes, 41 TB RAM
- 8 Nvidia A30 GPUs (24 GB each)
- 7 Nvidia H100 GPUs (mix of 80 GB and 94 GB)
- InfiniBand interconnect (HDR100)

## Node Types

| Type | Count | CPU | Cores | RAM | Storage |
|------|-------|-----|-------|-----|---------|
| Login/Head nodes | 3 | 2x Intel Xeon Silver 4309Y 2.8GHz | 8C/16T | 128–384 GB | 3.84 TB SSD |
| CPU Compute | 94 | 2x AMD EPYC 9334 2.7GHz | 32C/64T | 384 GB | 480 GB SSD |
| GPU (H100 HGX) | 1 (node 95) | 2x Intel Xeon Platinum 8462Y | 32C/64T | 512 GB | 480 GB SSD + 4x H100 80GB |
| GPU (H100 NVL) | 2 (nodes 96–97) | 2x Intel Xeon Platinum 8462Y | 32C/64T | 512 GB | 480 GB SSD + 2x H100 94GB or 1x H100 94GB |
| GPU (A30) | 4 (nodes 98–101) | 2x AMD EPYC 9534 2.45GHz | 64C/128T | 1024 GB | 480 GB SSD + 2x A30 24GB |

## GPU Partitions Detail

GPUs can be "sliced" into virtual GPUs. Available GPU partitions:

| Partition | GPU type | Count | VRAM each | Node(s) |
|-----------|----------|-------|-----------|---------|
| `h100` | H100 physical | 4 (80GB) or 1 (94GB) | 80 GB / 94 GB | g-04-02, g-05-01 |
| `h100-2.47gb` | H100 virtual | 4 | 47 GB | g-06-01 |
| `a30` | A30 physical | 2 | 24 GB | g-01-01, g-02-01 |
| `a30-2.12gb` | A30 virtual (half) | 4 | 12 GB | g-03-01, g-04-01 |
| `a30-4.6gb` | A30 virtual (quarter) | 8 | 6 GB | g-04-01 |

Total: 25 physical and virtual GPU slots across all partitions.

## Full SLURM Partition Config

Default memory if `--mem` not set: **64 GB per node**. Always specify `--mem` explicitly.

| Partition | Time limit | Nodes | Max nodes/job | Max running jobs | Cores/node | Memory/node | GPUs |
|-----------|-----------|-------|--------------|-----------------|-----------|------------|------|
| `dev` | 2 hours | shared w/ normal | 4 | 1 per user | 64 | 384 GB | — |
| `normal` | 2 days | 78 | 4 (default) or 8# | 100 submitted total† | 64 | 384 GB | — |
| `h100` | 2 days | 2 | 2 | 4 running GPU total† | 64 | 512 GB | 4 H100 80GB or 1 H100 94GB |
| `h100-2.47gb` | 2 days | 2 | 1 | 4 running GPU total† | 64 | 512 GB | 4 virtual H100 47GB |
| `a30` | 2 days | 2 | 2 | 4 running GPU total† | 128 | 1,024 GB | 2 A30 physical |
| `a30-2.12gb` | 2 days | 2 | 1 | 4 running GPU total† | 128 | 1,024 GB | 4 half-A30 virtual |
| `a30-4.6gb` | 2 days | 2 | 1 | 4 running GPU total† | 128 | 1,024 GB | 8 quarter-A30 virtual |
| `vdi` | 8 hours | 2 | 2 | — | 64 | 384 GB | — |

\# 8 nodes/job permitted for users whose code demonstrates efficient parallel scaling. Contact CIRC to request.

† Max 4 running GPU jobs across all GPU partitions combined; max 100 submitted jobs across normal + GPU partitions.

## Scheduling Algorithm

Priority = 100,000 × (Fairshare) + 1,000 × (Job age) + 1,000 × (Job size)

- **Fairshare**: Based on your **PI's research group** aggregate usage (not individual). Starts at 1.0, decreases as the group uses the cluster, recovers over ~2 weeks. Rolling out over approximately 2 months as of April 2026.
- **Job age**: 0 for new jobs, 1 for jobs 14+ days in queue
- **Job size**: Near 0 for small jobs, near 1 for large jobs (by CPU, memory, time, GPUs)

Check your fairshare: `sshare` (yours) or `sshare -a` (everyone)
