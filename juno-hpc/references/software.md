# Software & Parallel Programming — Juno

## Table of Contents
- [Available software](#available-software)
- [Python GPU programming](#python-gpu-programming)
- [Miniconda environments](#miniconda-environments)
- [Containers (Apptainer)](#containers-apptainer)
- [Pre-packaged applications](#pre-packaged-applications)
- [IDE: VS Code](#ide-vs-code)
- [Data transfer](#data-transfer)

## Available Software

**Compilers and toolkits:** GNU (v5/8/9/11/12/13/14), Intel 2025.0, OpenMPI, MPICH, CUDA (11.7/12.4/12.6), AMD µProf, Valgrind, Launcher, Spack, Apptainer, Miniconda

**Applications:** MATLAB, Gaussian, Ansys (Fluent, Lumerical), GROMACS, AMBER, NAMD, R, Python, ORCA, QChem, VASP, Stata, Ollama

Use `module avail` to see all available modules.

## Python GPU Programming

Python's GIL prevents true shared-memory parallelism with threads. Instead:

| Goal | Tool |
|------|------|
| CPU parallel | NumPy (C-backed), or multiprocessing |
| GPU compute | CuPy, PyTorch, TensorFlow, Numba |
| Multi-node | mpi4py |
| Serial throughput | Launcher, SLURM arrays |

GPU Python stack: `Python → CuPy/PyTorch → cuDNN/cuBLAS → GPU hardware`

Example GPU job with PyTorch:
```bash
module unload gnu14
module load cuda
# Inside conda env with pytorch+cuda installed:
python train.py
```

## Miniconda Environments

```bash
module load miniconda

# Create environment (use ~/work or /groups to avoid filling home)
conda create -p ~/work/envs/myenv python=3.12

# Initialize conda in shell
conda init bash
source ~/.bashrc

# Activate and install
conda activate ~/work/envs/myenv
conda install -c conda-forge pytorch torchvision cudatoolkit=12.4
pip install transformers datasets

# List/remove packages
conda list
conda remove scipy
```

In SLURM job scripts, activate the env before running:
```bash
module load miniconda
conda activate ~/work/envs/myenv
python my_script.py
```

## Containers (Apptainer)

Docker is not available on Juno (security risk). Use Apptainer (formerly Singularity) instead. You can convert Docker images to Apptainer `.sif` files.

Example SLURM job using Apptainer:
```bash
#!/bin/bash
#SBATCH --partition=normal
#SBATCH --nodes=1
#SBATCH --ntasks=1
#SBATCH --cpus-per-task=4
#SBATCH --time=00:10:00
#SBATCH --output=apptainer_test.out

module load apptainer

CONTAINER=/path/to/my_container.sif
WORKDIR=$PWD

apptainer exec \
    --bind $WORKDIR:/work \
    $CONTAINER \
    python /work/myscript.py arg1 arg2
```

## Pre-packaged Applications

### MATLAB

**Interactive (CLI):**
```bash
salloc -p normal --mem=2GB
srun --pty bash
module load matlab
matlab -nodisplay -nosplash -nodesktop -r "run('path/to/script.m'); exit;"
```

**Batch job:**
```bash
# In job.sh:
module load matlab
matlab -nodisplay -nosplash -nodesktop -r "run('path/to/script.m'); exit;"
```

**GUI (requires X11):**
```bash
ssh -X <netid>@juno.utdallas.edu
salloc -p normal --mem=2GB
squeue --me   # note node name
ssh -X c-XX-XX
module load matlab
matlab
```

### Gaussian

```bash
module load gaussian
g16 input.com > output.log
```
Gaussian automatically uses `~/scratch` for `.rwf` files during batch jobs.

### Ansys Fluent

**CLI batch:**
```bash
module load ansys/2025R1
fluent 2d -g -i sample.jou
```

**GUI:** SSH with `-X` flag, then run `fluent`.

## IDE: VS Code

**Recommended:** Use VS Code via Open OnDemand (runs on a compute node with more RAM).
- Go to `juno-ood.hpcre.utdallas.edu` → Interactive Apps → VS Code
- Select partition, time, memory → Launch → Connect to VS Code

**Not recommended:** VS Code Remote-SSH directly to login node (limited to 8 GB RAM, may crash).

## Data Transfer

Transfer files between your computer and Juno:

```bash
# Upload file to ~/work
scp myfile.dat <netid>@juno.utdallas.edu:~/work/

# Download file from Juno
scp <netid>@juno.utdallas.edu:/work/results.dat ./

# rsync (resumable, shows progress, good for large files)
rsync -P myfile.dat <netid>@juno.utdallas.edu:~/work/

# Upload entire directory
rsync -rP mydir/ <netid>@juno.utdallas.edu:~/work/mydir/
```

Also available: FileZilla (GUI), Open OnDemand file browser (upload/download via browser).
