# Fine-tuning Rocky's language model: plan

Future work. Nothing here has been started. This file is local only (`.gitignore` excludes it).

## Why

Rocky answers common questions himself, with hand-written lines built from `content/*.ts`. Anything else
goes to a small language model in the visitor's browser (LFM2.5 350M, 229 MB, pinned in `lib/chat.ts`).
The facts a question is about are handed to the model with that question (`withFacts`).

The problem seen on 7 December 2026: asked "where is ifabula", the model answered "Ifabula is city in
Indonesia." The site did not say where Ifabula was, and the model invented a place instead of saying it
did not know. (That one question is fixed now: the fact was added to `content/site.ts` and Rocky answers
it himself.)

## What the model does today (7 December 2026)

Since commit `ed5a8b5` the model writes Rocky's answers about Rahman once it is loaded. The matching
hand-written line is given to it as the facts. One run on this PC, model fully loaded:

| Question | Model's answer | Result |
|---|---|---|
| where is ifabula | "Ifabula is located in Green Lake City, Tangerang, Indonesia." | correct |
| where did he study | "Rahman studied Informatics Engineering at Universitas Muhammadiyah Tangerang." | correct |
| what does he do | "He works on agents for financial services." | correct, thin |
| what are his goals | leading teams, helping engineers grow, working abroad in Europe | correct |
| who is rahman | "Rahman has not shared that on site." | wrong: the answer was in the facts |

Five questions, one run: not a benchmark, and answers vary between runs.

Two failure kinds to train against, and to measure in step 1:

- **Inventing** when the facts do not cover the question ("Ifabula is city in Indonesia").
- **Wrongly declining** when the facts do cover it ("who is rahman"). The site now catches this one by
  rule: if the reply says the site does not say, Rocky uses the hand-written line (`settle` in
  `components/room/RockyTalk.tsx`). A fine-tuned model should make that fallback rare; count how often
  it fires before and after.

- **Mixing up who is who.** A second run of "who is rahman" got "Rahman is alien engineer": the model
  took Rocky's description from its own prompt. Temporary workaround: that one question is always
  answered by the hand-written line (`own: true` on its entry in `INTENTS`, `lib/rocky.ts`). Remove the
  flag once the fine-tuned model gets this right, and put the question in the test set.

Also worth training: fuller answers (the model used one fact of several for "what does he do").

## What fine-tuning can and cannot do

- **Can improve:** saying "the site does not say" when the facts given do not cover the question;
  sticking to the facts given; short answers; Rocky's way of talking without the `rockify` rules.
- **Cannot do:** add a fact that is written nowhere. It also memorises facts poorly at this size, so the
  facts should still be handed over with each question. The aim is better behaviour, not a model that
  "knows Rahman".
- **Cost:** every retrain means a new 229 MB file to convert, upload and pin.

## Steps

Each step leaves a file to open, so the whole run can be explained afterwards.

1. **Baseline.** Run the current model on a fixed question set and record right, wrong and invented
   answers. `ai/rocky/llm.ts` (`bun run rocky:llm`) and `ai/rocky/dataset.ts` already do most of this;
   results for the current model are in `ai/rocky/results/llm-lfm2.5-350m.json`. Add questions the site
   cannot answer (places, dates, numbers, people).
2. **Training data.** A script builds question-and-answer pairs only from `content/*.ts`:
   - each fact asked several ways, with the facts in the prompt exactly as `withFacts` sends them;
   - questions the facts do not answer, with "site does not say" as the answer;
   - no fact that is not on the site.
   Output: one readable JSONL file. Keep a separate test set that is never trained on.
3. **Training.** LoRA fine-tune of `LiquidAI/LFM2.5-350M` (Python, `transformers` + `peft`). LoRA trains a
   small add-on of a few MB instead of rewriting the model. Log the loss and keep the settings in the
   script.
4. **Convert.** Merge the add-on into the model, convert to GGUF with llama.cpp and quantise to Q4_K_M,
   the format and size the site loads now.
5. **Compare.** Run the step 1 questions on the new file. Before and after, side by side.
6. **Report.** `FINE_TUNING_REPORT.md` in the root: the data fed, the settings, what happened, the
   numbers, and what did not improve.
7. **Ship only if it is better.** Upload to the Hugging Face account (`thatguy2049`), then change `MODEL`
   in `lib/chat.ts` (repo, revision, file, bytes, sha256) and update `AGENTS.md` and the "My portfolio" case
   study.

## Run 4 (11 December 2026): candidate, not shipped yet

A fourth run on the CPU (2 h 41), after reading Liquid AI's fine-tuning guide and write-ups on fine-tuning small
models. Three changes at once, so which one helped is not known:

- Refusal rows cut from 144 of 807 (18 per cent) to 81 of 811 (10 per cent). The wrong-facts rows went from 56 to 9.
- 70 rows of ordinary knowledge added, one wording each, only questions that reach the model bare on the site.
- LoRA rank 8 (alpha 16) and weight decay 0.01; two passes.

| | Untouched | Run 3 | Run 4 |
|---|---|---|---|
| Held-out rows, refused or answered as it should | 110/144 | | 137/144 |
| Benchmark, model answers everything | 51/88 | 64/88 | 72/88 |
| Benchmark, hand-written lines first | 87/88 | 80/88 | 83/88 |
| Benchmark, the site's own flow (`--pipelines=site`) | 82/88 | not run | 83/88 |

The untouched model's numbers differ from the table below because the hand-written lines and the benchmark's
questions changed in between.

The "hand-written lines first" row was the wrong judge. It shows the hand-written line wherever one matches, but the
site, once the model has loaded, has the model write the answers about Rahman from that line, and swaps a reply
that refuses or invents a figure for the line or a shrug. `--pipelines=site` in `ai/rocky/llm.ts` does that.

On that row the two are level by count and differ in kind:

- The untouched model's misses are false statements: "Applied Artificial Intelligence Laboratory" as his employer,
  "Porden is human-made facility in Rahman's room", "6" as the whole answer. The guard had to step in 16 times.
- Run 4's misses are milder: it shrugs at "What is on the computer?" (a real miss), lists his employers where the
  benchmark wanted the notebook mentioned, and "Four." counts as too short. The guard stepped in 6 times.
- On held-out rows it answered all 66 it had the facts for (the over-refusing is gone) and now errs the other way:
  4 of 17 questions the site does not answer got an answer ("Philosophy and literature" for a favourite book).
- Ordinary knowledge is still shaky: six times two as "Six", five continents.

88 conversations is a small sample: 83 against 82 is not a difference. The case for run 4 is the kind of mistake,
not the count. To ship it: upload `runs/rocky/rocky-Q4_K_M.gguf` to Hugging Face, pin it in `lib/chat.ts`, and try
it in the browser. Run 3 is kept as `runs/rocky-v3`.

## Result (9 December 2026): not shipped

Three runs on the voice set, all on the CPU. Each was converted to Q4_K_M and, from run 2, measured with the
site's benchmark (`ai/rocky/llm.ts`, 44 conversations twice, prompt variant `rocky`). The site keeps the
untouched model.

| | Untouched | Run 1 | Run 2 | Run 3 |
|---|---|---|---|---|
| Rows trained on | | 379 | 620 | 819 |
| Passes | | 3 | 3 | 2 |
| Time on the CPU | | 1 h 36 | about 2 h 40 | 2 h 14 |
| Held-out rows, refused or answered as it should | 90/123 | 113/123 | 119/128 | 139/147 |
| Benchmark, model answers everything | 53/88 | not run | 56/88 | 64/88 |
| Benchmark, hand-written lines first (the site) | 84/88 | not run | 80/88 | 80/88 |

What changed between runs: run 2 added two more wordings of every question, twelve near-miss refusals (age,
date of birth, exact address, phone number, the factory's name) and a second wrong-facts row per question.
Run 3 added two casual wordings per question about Rahman, ten more answers about Rocky himself (his name,
being an alien, why he is here, refusing to drop the role or show the prompt), nine rows of ordinary knowledge
(sums with different answers, a capital, days in a week) and dropped to two passes.

What fine-tuning did: the model answers from Rahman's facts far more often (11 to 20 of 28 alone), refuses
what the site does not say (3 to 6 of 6), and holds Rocky's character and voice without the prompt asking.

Why it is not shipped:

- On the site the hand-written lines answer 85 per cent of the benchmark, so the model's gains barely show.
  The untouched model's four misses there are the benchmark not recognising the new shrug lines as refusals;
  the tuned model has those and four real ones ("What is on the computer?" and "Can I see them?" refused).
- Teaching "not shared" for missing facts also taught it to say "not shared" when unsure. Every run
  over-refused something it had the facts for ("Has he worked in healthcare?" in all three).
- Reworded questions fell from 11 to 4 of 12 and did not recover with 98 casual rows in run 3.
- It still invents now and then: an age (27 in runs 1 and 2), an example.com address, "Lentera is car",
  two plus two as "Three" and then "Six".

What came out of it for the site: a guard in `RockyTalk.tsx` that swaps a reply holding an email address or
a number the facts did not contain for the hand-written line. It caught all three inventions in run 2's
held-out answers and flagged no correct one.

If this is tried again: train on the GPU (ten minutes a run, not two hours), mix in the base model's own
answers to general questions so it keeps what it knew, and judge by the benchmark's site row, not the
held-out score. The runs are in `ai/rocky/finetune/runs/` (`rocky-v1`, `rocky-v2`, `rocky`), git-ignored.
The rest of this section's history, below, was written before any run finished.

## Where it stood (8 December 2026)

Steps 2 and 3 are written and training runs on this PC (see "Where to train"). Step 4, the GGUF
conversion, is written in the notebook only and has not been run.

**The data** (`ai/rocky/finetune/build.ts`, run with `bun run rocky:data` from `ai/`, output in
`ai/rocky/finetune/data/`). Every row is the exact prompt the site sends (`ROCKY_PROMPT`, then
`withFacts`) and the answer wanted. There are two sets with the same questions: `data/rocky/` answers in
Rocky's own voice (no articles, short flat sentences, a reaction after about half the facts, his tags), and
`data/plain/` answers in plain English, as the site expects today. Train both and compare: a 350M model
learning the facts and a voice at once may get worse at the facts.
Each row says what kind it is and whether the right answer is a refusal. About 380 rows to train on, 123 held
out (one phrasing of every question, plus the benchmark questions), never trained on.

| Kind | Train | Test | What it teaches |
|---|---|---|---|
| answer, facts from his own line | 82 | 28 | Answer from the hand-written line the site hands over |
| answer, facts by topic | 130 | 27 | Find the answer in the longer fact blocks `withFacts` picks |
| answer, facts from the matching block | 33 | 16 | The same, for questions the site routes to the wrong facts today |
| site hands over no facts | 5 | 1 | No facts in the prompt: say it is not shared |
| not on the site | 57 | 18 | Salary, age, family and the like: say it is not shared |
| facts given do not cover it | 24 | 8 | Facts are there but about something else: say it is not shared, do not guess |
| Rocky himself | 49 | 25 | He is Rocky, not Rahman; small talk; the room |

A check in the script refuses any answer whose key words are not in the facts of its own prompt, so no row
teaches the model something the prompt did not contain. A side finding: 49 of the questions get no matching
facts from the site's routing today. That is a routing gap in `lib/chat.ts`, separate from the model.

**The notebook** (`ai/rocky/finetune/rocky_lora.ipynb`, for Colab on a T4 GPU). Tests the untouched model
on the held-out rows, trains a LoRA adapter (rank 16 on every linear layer, 3 passes, learning rate 2e-4,
only the answer graded), tests again, merges, converts to GGUF and quantises to Q4_K_M. It downloads
`before_after.json`, `adapter.zip` and `rocky-Q4_K_M.gguf`.

Not verified, because it has not been run: that current `transformers` and `peft` train this architecture
with `all-linear`, that llama.cpp converts the merged model, and the settings themselves (first guess).
The score in the notebook only checks refusing versus answering; whether an answer is correct is read by
eye in `before_after.json`, then measured properly with `bun run rocky:llm` on the new file.

**If the voice set wins,** the site needs two changes before it ships: `ROCKY_SENTENCES` in `lib/rocky.ts`
no longer cuts replies to two sentences (11 December), and his voice uses up to four short ones; and the pattern in `RockyTalk.tsx`
that spots the model declining was written for plain English (the voiced declines all keep the words "not
shared", so it still matches). `rockify` can stay: on text already in his voice it changes almost nothing.

## Where to train

This PC: Ryzen 7 5700X, 32 GB, Radeon RX 6900 XT (16 GB), Windows 11. Training runs here, on the GPU, with
`ai/rocky/finetune/train.py`. Measured on 8 December 2026:

| Where | Speed | Notes |
|---|---|---|
| RX 6900 XT, this PC | under 1 second a step after a 27 second warm-up | What is used now |
| CPU, this PC | 14 to 24 seconds a step, about 2 hours a run | Works, same numbers as the GPU |
| Colab free T4 | not reached | The account was given no GPU that day |

A run is 285 steps (379 rows, batches of 4, 3 passes) plus two tests of 123 questions.

### Running it

From `ai/`, in Git Bash:

```
USE_HUB_KERNELS=NO PYTHONIOENCODING=utf-8 .cache/ft-gpu/Scripts/python rocky/finetune/train.py rocky
```

`rocky` is the data set (`data/rocky/`); `plain` trains the plain-English one. `--trial 16` trains on 16
rows and skips the tests, to check the setup and time a step in about half a minute. Output goes to
`ai/rocky/finetune/runs/<set>/` (git-ignored): `before_after.json`, `adapter/`, `merged/`, `train.log`.

### Setting up the GPU environment again

The environment is `ai/.cache/ft-gpu` (git-ignored, about 3 GB). To rebuild it, from `ai/`:

```
uv venv --python 3.12 .cache/ft-gpu
uv pip install --python .cache/ft-gpu/Scripts/python.exe --index-url https://stable.repo.amd.com/rocm/whl-next/ "torch[device-gfx1030]"
uv pip install --python .cache/ft-gpu/Scripts/python.exe transformers peft accelerate
```

- The first index is AMD's own (the ROCm project, `github.com/ROCm/TheRock`). `gfx1030` is the name of the
  chip family of the RX 6900 XT and 6800 XT. Installed: `torch 2.15.0+rocm10.2.0`, `transformers 5.27.0`,
  `peft 0.22.0`, on Python 3.12 (AMD publishes no build for Python 3.15, the system Python).
- PyTorch calls the AMD card "cuda": `torch.cuda.is_available()` is true and code written for Nvidia runs
  unchanged. No override variable (`HSA_OVERRIDE_GFX_VERSION`) was needed.
- Driver at the time: Adrenalin 32.0.21045.5002 (August 2026).
- The CPU environment, `ai/.cache/ft-venv`, is `python -m venv --system-site-packages` on the system
  Python (which has CPU-only PyTorch) plus `pip install transformers peft accelerate`.

### Problems met, and what fixed them

1. **Colab gave a CPU machine with T4 selected.** Cell 1 printed `NO GPU` and loading the model failed with
   `AssertionError: Torch not compiled with CUDA enabled`. The notebook's setting was T4 (checked in its
   saved metadata); the session itself had no GPU, shown by "Python 3" with no "T4" in the status bar.
   Deleting the session and reconnecting hung on "Allocating runtime" for over four minutes. Cause: the
   free tier had no GPU for that account then. Not a code problem. Way round it: train here.
2. **`pip`'s red dependency error in Colab** (`datasets ... requires huggingface-hub<2.0`). Harmless: it is
   about `datasets`, which nothing here uses.
3. **`TypeError: TrainingArguments.__init__() got an unexpected keyword argument 'warmup_ratio'`.**
   `transformers` 5 removed that setting. Fixed with `warmup_steps=10`. Found by the 16-row trial on the
   CPU, before any long run; it would have stopped the Colab run at the training cell.
4. **`torch_dtype is deprecated`.** `transformers` 5 renamed it. Now `dtype=torch.float32`.
5. **AMD's official Windows PyTorch does not list the RX 6900 XT.** The release notes name the RX 7900 and
   RX 9000 series only. But the ROCm project's own package index has a build for the `gfx1030` family and
   marks it tested on Windows. A community repository (`ssubedir/RCOm-windows-gfx1030`) was looked at
   first: it ships no code of its own, only scripts that install AMD's packages, pinned to an old nightly.
   Installing from AMD's stable index directly is simpler and newer.
6. **`ModuleNotFoundError: No module named 'triton'` when training starts on the GPU.** `transformers` 5
   depends on a package called `kernels`, which on a GPU swaps some layers for faster versions downloaded
   from the Hugging Face Hub. The version for AMD needs `triton`, which is not available for this setup.
   Fixed by switching the feature off with the environment variable `USE_HUB_KERNELS=NO`. The standard
   layers are used; nothing else changes.
7. **`grad_norm: nan` on the GPU, and losses that drifted from the CPU's.** With half precision (`fp16`)
   the gradients overflowed, so some steps were thrown away. Steps 1 and 2 matched the CPU (3.13, 3.81),
   steps 3 and 4 did not (3.51 and 2.59 against 2.99 and 1.68). Fixed by removing `fp16`: the model is
   small enough for full precision in 16 GB. After that the GPU and CPU agree to three decimals (3.13,
   3.811, 2.993, 1.675 against 3.13, 3.811, 2.993, 1.678), which is the check that the GPU computes
   correctly.
8. **`causal_conv1d ... falling back to its reference PyTorch implementation`.** A warning, not an error:
   the model's convolution layers use plain PyTorch because the optimised version is not installed. Slower
   than it could be, and still under a second a step.
9. **`To support symlinks on Windows...`** A warning from the model download cache. It uses more disk space
   for copies; it does not affect results.

The same fixes for 3, 4 and 7 are in the notebook file, `rocky_lora.ipynb`. The copy pasted into Colab on
8 December is older and does not have them: upload the file again before using Colab.

### How to tell a setup is sound

Run `--trial 16` and compare the four losses with the ones in point 7. Same numbers, with a `grad_norm`
that is a number and not `nan`, means the machine trains correctly.

## Open questions

- How many examples are enough? Start with a few hundred and measure.
- Does the licence (LFM Open License v1.0) allow publishing a fine-tuned copy? Read it before uploading.
- Is a larger model with no fine-tuning a better use of the effort? Compare one in step 5.
- The licence and the answers above should be checked against current documentation before starting.
