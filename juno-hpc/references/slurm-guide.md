# SLURM Job Guide — Juno

## Table of Contents
- [Basic CPU job](#basic-cpu-job)
- [GPU job](#gpu-job)
- [Interactive session](#interactive-session)
- [High-throughput with Launcher](#high-throughput-with-launcher)
- [SLURM array jobs](#slurm-array-jobs)
- [Job output and monitoring](#job-output-and-monitoring)

## Basic CPU Job

> **Always specify `--mem=`** — the default is only 64 GB per node, not the full node memory.

```bash
#!/bin/bash
#SBATCH --job-name=my_job
#SBATCH --partition=normal
#SBATCH --nodes=1
#SBATCH --ntasks-per-node=16
#SBATCH --mem=60G
#SBATCH --time=2-00:00:00
#SBATCH --output=my_job_%j.out

module list

# Scratch I/O pattern (use for heavy I/O jobs)
SRC=/groups/mypi/myproject
cd ~/scratch
mkdir -p job_$SLURM_JOB_ID
cd job_$SLURM_JOB_ID

cp $SRC/input_data .
./my_program input_data results
cp results $SRC/

cd ..
rm -rf job_$SLURM_JOB_ID
```

## GPU Job

```bash
#!/bin/bash
#SBATCH --job-name=gpu_train
#SBATCH --partition=h100
#SBATCH --nodes=1
#SBATCH --ntasks-per-node=8
#SBATCH --mem=60G
#SBATCH --time=2-00:00:00
#SBATCH --gres=gpu:1
#SBATCH --output=gpu_train_%j.out

module list
module unload gnu14
module load cuda

python train.py --epochs 100
```

For A30 GPU: change `--partition=a30` and adjust `--gres=gpu:1`.

## Interactive Session

Two-step process:

```bash
# Step 1: Allocate resources
salloc -p normal --mem=4GB --ntasks-per-node=4

# Step 2: Open interactive shell on allocated node
srun --pty bash
# Prompt changes to [netid@c-XX-XX ~]$
```

For GPU interactive:
```bash
salloc -p h100 --mem=4GB --gres=gpu:1
srun --pty bash
```

For GUI apps (MATLAB, Fluent) — SSH with X11 forwarding:
```bash
ssh -X <netid>@juno.utdallas.edu
salloc -p normal --mem=2GB
squeue --me   # find which node was assigned
ssh -X c-XX-XX
module load matlab
matlab
```

## High-Throughput with Launcher

Use Launcher to run many independent serial tasks in parallel (serial throughput pattern):

```bash
# tasklist.txt — one command per line
python myscript.py input_1.txt output_1.txt
python myscript.py input_2.txt output_2.txt
python myscript.py input_3.txt output_3.txt
...
python myscript.py input_100.txt output_100.txt
```

```bash
#!/bin/bash
#SBATCH --job-name=launcher_job
#SBATCH --partition=normal
#SBATCH --nodes=2
#SBATCH --ntasks-per-node=64
#SBATCH --time=00:30:00
#SBATCH --output=launcher_%j.out
#SBATCH --error=launcher_%j.err

module load launcher

export LAUNCHER_WORKDIR=$PWD
export LAUNCHER_JOB_FILE=$PWD/tasklist.txt
export LAUNCHER_PPN=64       # tasks per node
export LAUNCHER_NHOSTS=2

$LAUNCHER_DIR/paramrun
```

## SLURM Array Jobs

Run the same script many times with different inputs:

```bash
#!/bin/bash
#SBATCH --job-name=array_job
#SBATCH --partition=normal
#SBATCH --array=1-100
#SBATCH --ntasks-per-node=4
#SBATCH --mem=8G
#SBATCH --time=1:00:00
#SBATCH --output=array_%A_%a.out

python process.py --input input_${SLURM_ARRAY_TASK_ID}.dat
```

## Job Output and Monitoring

Output file is written to the submission directory when job completes.

```bash
sbatch job.sh                        # returns: Submitted batch job XXXXXXX
squeue --me                          # check status: R=running, PD=pending
squeue -u <netid>                    # same thing
scancel <jobid>                      # cancel job
cat my_job_<jobid>.out               # view output
sinfo                                # partition availability
sshare                               # your fairshare score
```

Job states: `R` = Running, `PD` = Pending, `CG` = Completing

## Compiling Code

**Serial:**
```bash
gcc -o mybin mycode.c
gfortran -o mybin mycode.f90
```

**OpenMP (shared memory parallel):**
```bash
gcc -fopenmp -o mybin mycode.c
export OMP_NUM_THREADS=8
./mybin
```

**MPI (distributed memory) — must run via SLURM, not login node:**
```bash
mpicc -o mybin mycode.c
# In job script: mpirun -np 4 ./mybin
```

**CUDA (GPU):**
```bash
module unload gnu14
module load cuda
nvcc -o mybin mycode.cu
# Run only on GPU node via SLURM
```

**Hybrid MPI + OpenMP:**
```bash
mpicc -fopenmp -o mybin mycode.c
# In job script:
export OMP_NUM_THREADS=4
mpirun -np 4 ./mybin
```

Available compilers: GCC 5/8/9/11/12/13/14, Intel 2025.0, CUDA 11.7/12.4/12.6, MPI: mpich/openmpi/prun
