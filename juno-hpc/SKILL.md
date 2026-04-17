---
name: juno-hpc
description: Expert knowledge of the UTD Juno HPC cluster (SLURM scheduler, partitions, storage, modules, parallel programming). Use when the user asks about running jobs on Juno, writing SLURM batch scripts, choosing GPU/CPU partitions, managing storage quotas, loading software modules, transferring data, setting up conda environments, or any task related to UTD's Juno HPC system.
---

# Juno HPC Cluster — UTD

## Quick Reference

**Login:** `ssh <netid>@juno.utdallas.edu` (requires campus network or VPN)
**Web portal:** Open OnDemand at `juno-ood.hpcre.utdallas.edu`
**Support:** circ-assist@utdallas.edu

## Storage Directories

| Path | Size | Backed up | Use for |
|------|------|-----------|---------|
| `~` (Home) | 50 GB | Yes | Config files, scripts, small files. Never for batch I/O |
| `~/work` | 1 TB | Yes | Large software, data, results. OK for light/moderate I/O |
| `/groups/<pi-name>` | 1 TB+ | Yes | Shared group datasets, models |
| `~/scratch` | 30 TB | **No** | Batch job I/O only. Purged after 45 days of no access |

Check quota: `mfsgetquota -H ~` or `mfsgetquota -H ~/work`

**Scratch is 10x faster than home/work/groups for I/O.** Always use it for batch jobs with heavy I/O.

### Scratch usage pattern
```bash
cd ~/scratch && mkdir my_job && cd my_job
cp /groups/<pi>/data/input .        # 1. Copy IN
./my_program input output           # 2. Read/write in scratch
cp output /groups/<pi>/results/     # 3. Copy OUT
cd .. && rm -rf my_job              # 4. Clean up
```

## SLURM Quick Commands

```bash
sbatch job.sh          # submit batch job
squeue --me            # list your jobs
scancel <jobid>        # cancel a job
sinfo                  # show partition status
sshare                 # your fairshare value
sshare -a              # all users' fairshare
mfsgetquota -H ~       # check home quota
mfsgetquota -H ~/work  # check work quota
```

## Choosing a Partition

| Partition | Time | Cores/node | Memory | GPUs | Best for |
|-----------|------|-----------|--------|------|---------|
| `dev` | 2h | 64 | 384 GB | — | Testing, short jobs, debugging |
| `normal` | 2d | 64 | 384 GB | — | CPU production workloads |
| `h100` | 2d | 64 | 512 GB | 4×H100 80GB or 1×H100 94GB | Large GPU jobs |
| `h100-2.47gb` | 2d | 64 | 512 GB | 4×virtual H100 47GB | Medium GPU |
| `a30` | 2d | 128 | 1024 GB | 2×A30 24GB (physical) | ML training |
| `a30-2.12gb` | 2d | 128 | 1024 GB | 4×virtual A30 12GB | Smaller GPU jobs |
| `a30-4.6gb` | 2d | 128 | 1024 GB | 8×virtual A30 6GB | Small GPU jobs |
| `vdi` | 8h | 64 | 384 GB | — | GUI interactive sessions |

**Default memory:** 64 GB per node if `--mem` is not specified. Always set `--mem` explicitly.

**User limits:** Max 100 submitted jobs (normal + GPU partitions). Max 4 running GPU jobs across all GPU partitions combined. `dev`: max 1 running job. Max 4 nodes/job (8 by request for efficient parallel jobs).

**Fairshare** is now based on your PI's research group usage (not individual/departmental). Lower = higher-priority jobs.

**Partition selection guide:**
- ML/DL big model → `h100`; medium model → `a30`
- OpenMP (multithreaded) CPU → `normal` (or `a30` for more RAM)
- MPI (multi-node) CPU → `normal`
- Compiling/debugging → `dev`

For full hardware specs see: [references/cluster-specs.md](references/cluster-specs.md)

## SLURM Batch Job Template

```bash
#!/bin/bash
#SBATCH --nodes=1
#SBATCH --ntasks-per-node=8
#SBATCH --mem=30G
#SBATCH --time=2:00:00
#SBATCH --partition=normal
#SBATCH --job-name=my_job
#SBATCH --output=my_job_%j.out

module list   # log loaded modules

# Your commands here
python my_script.py
```

For GPU jobs add: `#SBATCH --gres=gpu:1`

For complete SLURM examples (GPU, MPI, array jobs, Launcher, interactive) see: [references/slurm-guide.md](references/slurm-guide.md)

## Module System

```bash
module avail                  # list available software
module list                   # show loaded modules
module load <name>            # load a module
module unload <name>          # unload a module
```

Default modules: `gnu14`, `openmpi5`, `ucx`, `libfabric`, `hwloc`, `autotools`, `prun`, `ohpc`

## Interactive Sessions

```bash
salloc -p normal --mem=2GB    # reserve a compute node
srun --pty bash               # open shell on it
# Prompt changes to: [netid@c-XX-XX ~]$
```

For GUI programs (MATLAB, Fluent), SSH with `-X`:
```bash
ssh -X <netid>@juno.utdallas.edu
```

## Installing Python Packages (Miniconda)

```bash
module load miniconda
conda create -p ~/work/my_env python=3.12   # create in ~/work (recommended)
conda init bash && source ~/.bashrc
conda activate ~/work/my_env
conda install scipy tensorflow
pip install my_package
```

For parallel programming patterns (OpenMP, MPI, CUDA, Python GPU) see: [references/software.md](references/software.md)
