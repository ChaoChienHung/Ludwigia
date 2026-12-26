---
name: nus-soc-slurm
description: Prepare, submit, monitor, and troubleshoot GPU or CPU batch jobs on the NUS School of Computing Slurm cluster from a Git-synced project, including node failures, log hand-off through Git, and running several jobs at once. Use when work mentions the SoC cluster, xlogin, sbatch, srun, sinfo, sacct, a failed or instantly exiting job, or moving an experiment from a laptop to SoC.
---

# NUS SoC Slurm Guide

Goal: run experiments written on a laptop reliably on the NUS SoC cluster, find the cause quickly when one fails, and let an AI assistant that **cannot see the cluster** still get logs through Git and interpret the results.

This guide comes from running recommendation models (TIGER, SASRec, FMRec) on SoC in November 2026. Partition names, GPU models, and node health all change; anything dated below is **what was observed then**, so confirm it on the cluster before relying on it.

## 1) Connect and check the current state

1. Outside the NUS network, connect by following NUS's current VPN instructions, then log in to a login node (for example `xlogin.comp.nus.edu.sg`). Never write accounts, passwords, tokens, or SSH keys into any repo file.
2. Read the official [SoC Slurm guide](https://dochub.comp.nus.edu.sg/cf/guides/compute-cluster/slurm) and [Slurm Info](https://dochub.comp.nus.edu.sg/cf/guides/compute-cluster/slurm-info) first. If they are unreachable, check on the cluster:

```bash
sinfo -o '%P %l %a %G'                    # partitions, time limits, GPU types
sinfo -N -o '%N %P %G %T' | sort -u       # partition, GPU, and state of each node
squeue -u "$USER"
```

3. Use the login node only for `git`, `sbatch`, `squeue`, and `sacct`. Do not import PyTorch or train there: in 2026-11 its virtual memory limit was 1 GiB, and `import torch` failed. To test GPU code, get a compute node with `salloc` or `srun`.

## 2) Moving code and logs between the laptop and SoC

Git is the only channel; the AI assistant never logs in to the cluster:

- **Code → SoC**: commit locally and push to `main`; on SoC, run `git pull --ff-only`. A running job uses the code from when it started, so the first log line should print `commit=`.
- **Logs → assistant**: commit `slurm-*.out` on SoC and push; the assistant runs `git fetch` and reads the files. Old logs whose numbers are already in the research notes can be removed with `git rm`; record how to get them back: `git show <commit>:<file>`.
- **Push from SoC rejected (`fetch first`) or pull reports divergent branches**: run `git log --oneline origin/main..HEAD` to see what is extra locally, then `git pull --rebase` and `git push`. Never force push.
- **Do not leave placeholders such as `<JOBID>` in commands for the user.** bash treats `<JOBID>` as input redirection and reports `JOBID: No such file or directory`. Write commands that find the value themselves:

```bash
f=$(ls -t slurm-*.out | head -1); echo "$f"; grep -v "Requirement already" "$f" | tail -20
```

## 3) Writing the batch script

- Use one `run.sbatch` with selectable stages per training workflow. Choose the model and stage with environment variables (such as `MODEL=`, `STAGE=`, `RUN_NAME=`) and submit with `sbatch --export=ALL run.sbatch`. Keep the implementation in a reusable Python entry point; the script only orchestrates.
- Put `#SBATCH` lines right after the shebang; Slurm does not expand shell variables in them. The `--output` directory must exist before submission.
- Print `job=`, `commit=`, model, stage, and run name at the very start; read that line before any number.
- Validate inputs and settings before expensive work, and `exit 2` when they are invalid. If the run directory has a checkpoint, resume; if it exists without one, refuse rather than overwrite from scratch.
- Have the training program check `torch.cuda.is_available()` **before** creating the output directory, so a broken node leaves nothing half-done and the same run name can be resubmitted.
- **Running several jobs at once**: submit one job per model with a train-only stage (such as `STAGE=train`). Stages that prepare data (`all`, `prepare`) make every job write the same data at once with no lock. Each job takes one GPU, so check the quota first.
- Use `--job-name=<project>-<model>` so log file names show the model.

## 4) Monitoring and interpreting

```bash
squeue -u "$USER"
sacct -u "$USER" -S today --format=JobID%12,JobName%15,State,ExitCode,Elapsed,NodeList%10
```

- `NodeList` shows which node each job landed on; comparing failed and successful jobs is the fastest way to spot a node problem.
- Leaving the queue does not mean success: read the log, tell `TIMEOUT` from `COMPLETED`, and confirm the expected outputs (checkpoint, metrics file) exist before reporting results.
- Use validation to select models, and run the held-out test once, only after the final choice. Record the job ID, commit, and run name with every number.

## 5) Troubleshooting

### Job ends within seconds: `CUDA unknown error` → `CUDA is unavailable`

The log shows the PyTorch warning `CUDA initialization: CUDA unknown error`, then the program reports `CUDA is unavailable`, and the last line is `srun: error: <node>: task 0: Exited with exit code 2`.

- This is a node problem, not a code problem. On 2026-11-19 it happened repeatedly on `xgpe2`, `xgpe4`, and `xgpe6` (`gpu:nv:1`), while a job on `xgpf11` trained normally at the same time.
- **Trap: a broken node looks `idle` in `sinfo`.** Every job dies on arrival, so it is always free, and Slurm prefers to send new jobs to idle nodes. Excluding one node at a time only moves the job to the next broken node of the same type; exclude the whole group.
- **Trap: `--exclude` accepts only nodes that exist.** `--exclude='xgpe[0-6]'` was rejected because `xgpe5` does not exist (`Invalid node name specified`). List the real nodes with `sinfo -N`, then write `--exclude='xgpe[0-4,6]'`.
- You can also request a GPU type directly, such as `--gpus=a100-40:1` (see the `GRES` column of `sinfo` for types, and confirm the partition has it).

### `no kernel image is available` on an old GPU

Old cards such as the TITAN V (sm_70) are not supported by newer PyTorch builds for CUDA 13. Install a CUDA 12.6 version from an explicit package index, for example `torch==2.7.1+cu126` with `--extra-index-url https://download.pytorch.org/whl/cu126`, and write the same command in the requirements comments and the batch script.

### Other

- **Long queue**: check `squeue`, `scontrol show job <id>`, the requested resources, and the partition state before deciding to change resources.
- **Failure or OOM**: read the `sacct` state, exit code, and `MaxRSS` together with the log to tell apart out-of-memory, Python exceptions, missing data, timeouts, and package errors.
- **pip or git hits a `/tmp` quota**: set `TMPDIR` to a writable project directory and retry; `--no-cache-dir` alone does not move the temporary directory.
- **No log**: confirm that the job actually started and where `--output` resolved to.

## 6) Rules

- Preparing or reviewing a script is not permission to submit it. Submitting, cancelling, or changing a job needs an explicit request from the user; normally the assistant gives the complete command and the user runs it.
- Do not push code or publish data on your own just to make a submission possible.
- Keep raw data, checkpoints, and caches on an allowed persistent file system, out of Git; commit only small Slurm logs.
- Extra GPUs do not help single-process training. Do not request a specific node unless the work needs it; prefer excluding known broken nodes.

Reference: [Slurm `sbatch` manual](https://slurm.schedmd.com/sbatch.html).
