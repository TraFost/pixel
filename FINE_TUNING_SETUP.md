# Fine-tuning Rocky's model on this PC, start to end

How to go from nothing to a fine-tuned model file, on Windows 11 with an AMD Radeon RX 6900 XT. Why the
model is being fine-tuned, and what the data contains, is in `FINE_TUNING_PLAN.md`; the errors met along the
way and their fixes are in its section "Problems met, and what fixed them".

Commands are for Git Bash, run from the `ai/` folder unless a step says otherwise.

| Step | State on 9 December 2026 |
|---|---|
| 1 to 4 | Done and working |
| 5, a full training run | Done three times on the CPU. On the GPU the PC restarted at step 71 of 285 (see "If the PC restarts") |
| 6 to 8 | Run for each model, except the upload: none was shipped. The results are in `FINE_TUNING_PLAN.md`, "Result" |

## What you need

- Windows 11, an AMD Radeon RX 6900 XT or 6800 XT (chip family `gfx1030`), a recent Adrenalin driver
  (32.0.21045.5002, August 2026, was used).
- [Bun](https://bun.sh) and [uv](https://docs.astral.sh/uv/). uv fetches Python 3.12 by itself.
- About 6 GB of disk: 3 GB for the GPU environment, 1.5 GB for the base model, the rest for a run's output.
- Internet for the first run (the packages, and the base model from Hugging Face).

## 1. Build the training data

```
bun rocky/finetune/build.ts
```

Writes `rocky/finetune/data/rocky/` (answers in Rocky's voice) and `data/plain/` (plain English), each with
`train.jsonl` and `test.jsonl`. Run it again whenever `content/*.ts`, `lib/rocky.ts`, `lib/chat.ts` or the
answers in `build.ts` change: the prompts in the data are the exact prompts the site sends.

To change what Rocky is taught, edit the entries in `build.ts`: `ask` is the ways a question is put (the
last one is held out for testing), `say` is the answer in his voice, `plain` the same in plain English.

## 2. Create the GPU environment

```
uv venv --python 3.12 .cache/ft-gpu
uv pip install --python .cache/ft-gpu/Scripts/python.exe --index-url https://stable.repo.amd.com/rocm/whl-next/ "torch[device-gfx1030]"
uv pip install --python .cache/ft-gpu/Scripts/python.exe transformers peft accelerate
```

The second line is the part that makes an AMD card work: it installs PyTorch built on ROCm, AMD's
equivalent of Nvidia's CUDA, from AMD's own package index. It downloads about 1.1 GB. For another AMD card
the name after `device-` changes (`gfx1031` for the RX 6700 XT, `gfx1032` for the RX 6600); the list is on
the index page.

Versions this produced: `torch 2.15.0+rocm10.2.0`, `transformers 5.27.0`, `peft 0.22.0`.

## 3. Check PyTorch sees the card

```
.cache/ft-gpu/Scripts/python -c "import torch; print(torch.__version__, torch.cuda.is_available(), torch.cuda.get_device_name(0))"
```

Expected: `2.15.0+rocm10.2.0 True AMD Radeon RX 6900 XT`. PyTorch calls the AMD card "cuda", so code written
for Nvidia runs unchanged.

## 4. Run the 30-second trial

```
USE_HUB_KERNELS=NO PYTHONIOENCODING=utf-8 .cache/ft-gpu/Scripts/python rocky/finetune/train.py rocky --trial 16
```

It trains on 16 rows and prints four lines. They should read close to:

```
{'loss': '3.13',  'grad_norm': '28.05', ...}
{'loss': '3.811', 'grad_norm': '34.49', ...}
{'loss': '2.993', 'grad_norm': '30.58', ...}
{'loss': '1.675', 'grad_norm': '13.26', ...}
```

The same losses, with `grad_norm` a number and not `nan`, mean the card computes correctly: the CPU gives
these numbers too. `USE_HUB_KERNELS=NO` is required on AMD; without it training stops with
`No module named 'triton'`.

## 5. Train

```
USE_HUB_KERNELS=NO PYTHONIOENCODING=utf-8 PYTHONUNBUFFERED=1 .cache/ft-gpu/Scripts/python rocky/finetune/train.py rocky > rocky/finetune/runs/rocky/train.log 2>&1
```

Create `rocky/finetune/runs/rocky/` first if it is not there. Use `plain` in both places for the
plain-English set. What happens, in order:

1. The untouched model answers the 123 held-out questions ("before").
2. A LoRA adapter is attached: the original 350 million weights are frozen and about 6 million new ones
   (1.7 per cent) are trained.
3. 285 training steps: 379 rows, 4 at a time, 3 passes. About a second a step on this card. After each pass
   the loss on the held-out questions is printed (`eval_loss`); it should fall with the training loss.
4. The tuned model answers the same 123 questions ("after").
5. The adapter is saved, then folded into the model and saved whole.

Follow it with `tail -f rocky/finetune/runs/rocky/train.log`.

Output, in `rocky/finetune/runs/rocky/` (git-ignored):

| File | What |
|---|---|
| `before_after.json` | Every held-out question with the wanted answer, the answer before and the answer after, and the loss log |
| `adapter/` | The trained weights alone, a few megabytes |
| `merged/` | The whole tuned model, full precision, about 1.4 GB |
| `train.log` | Everything printed |

## 6. Read the result

The script prints a BEFORE and an AFTER score. It only counts whether the model refused or answered when it
should have. Whether an answer is right, and whether it sounds like Rocky, is read in `before_after.json`.

## 7. Convert to the file the site loads

The site runs a GGUF file through llama.cpp, compressed to 4 bits (`Q4_K_M`, about 229 MB).

```
git clone --depth 1 https://github.com/ggml-org/llama.cpp .cache/llama.cpp-src
uv pip install --python .cache/ft-gpu/Scripts/python.exe .cache/llama.cpp-src/gguf-py sentencepiece
.cache/ft-gpu/Scripts/python .cache/llama.cpp-src/convert_hf_to_gguf.py rocky/finetune/runs/rocky/merged --outfile rocky/finetune/runs/rocky/rocky-f16.gguf --outtype f16
.cache/llama.cpp-b12810/llama-quantize.exe rocky/finetune/runs/rocky/rocky-f16.gguf rocky/finetune/runs/rocky/rocky-Q4_K_M.gguf Q4_K_M
```

`llama-quantize.exe` is already in `ai/.cache/llama.cpp-b12810`, from the earlier experiments.

## 8. Compare with the model on the site, then ship

1. Run the benchmark on the new file and on the current one (questions in `rocky/dataset.ts`). The new file
   is listed under `TUNED` in `rocky/models.ts`: update its `bytes` and `sha256` after each conversion.

   ```
   bun rocky/llm.ts lfm2.5-350m,lfm2.5-350m-rocky --variants=rocky --pipelines=llm,hybrid --samples=2
   ```
2. Ship only if it is better. Read the licence (LFM Open License v1.0) before publishing a tuned copy.
3. Upload the GGUF to the Hugging Face account, then change `MODEL` in `lib/chat.ts` (repo, revision, file,
   bytes, sha256). If the voice set is the one shipped, raise `ROCKY_SENTENCES` in `lib/rocky.ts`. Update
   `AGENTS.md` and the "My portfolio" case study, and remove the `own: true` workaround on "Who is Rahman?".

## If the PC restarts

On 8 December 2026 the PC restarted by itself 71 steps into the first full GPU run. Windows recorded it as
Kernel-Power event 41 with bugcheck code 0, no crash dump and no hardware error record: the machine lost
power or was reset, it did not blue-screen. The same event is in the log nine more times in the 60 days
before, on days no training ran, so the fault is older than this work. A sustained GPU load can bring it out.

Nothing was lost but the run: the script saves only at the end.

The likely cause here: the PC and monitor are plugged into a 550 VA stabilizer, which clicked between its
low and high settings only during GPU training. Under that load the PC draws more than a stabilizer of that
size delivers (the power supply itself is 850 W). Plug the PC into the wall through a surge-protected strip
if the power supply's label says 100-240V, or use a stabilizer or UPS of 1000 VA or more.

Other things to check, cheapest first: GPU and CPU temperatures under load (AMD Adrenalin shows them), dust and
fans, the power cables to the graphics card (two separate cables, not one split), the power supply's age
and wattage, and memory (Windows Memory Diagnostic).

Training on the CPU avoids the graphics card entirely and takes about two hours:

```
python -m venv --system-site-packages .cache/ft-venv
.cache/ft-venv/Scripts/python -m pip install transformers peft accelerate
PYTHONIOENCODING=utf-8 PYTHONUNBUFFERED=1 .cache/ft-venv/Scripts/python rocky/finetune/train.py rocky > rocky/finetune/runs/rocky/train.log 2>&1
```
