import argparse
import json
import re
import time
from collections import Counter
from pathlib import Path

import peft
import torch
import transformers
from peft import LoraConfig, get_peft_model
from transformers import AutoModelForCausalLM, AutoTokenizer, Trainer, TrainingArguments

HERE = Path(__file__).parent
BASE = 'LiquidAI/LFM2.5-350M'
DECLINES = re.compile(r"\b(does|do|did) not know|don't know|doesn't know|not know|no idea|cannot (say|tell)|can't (say|tell)|not on (the |this )?site|has no|have no|not (shared?|told|there)|hasn't shared|private|unknown\b", re.I)

args = argparse.ArgumentParser()
args.add_argument('set', choices=['rocky', 'plain'])
args.add_argument('--epochs', type=float, default=3)
args.add_argument('--rank', type=int, default=16)
args.add_argument('--trial', type=int, default=0, help='train on this many rows only and skip the tests, to time a step')
args = args.parse_args()

device = 'cuda' if torch.cuda.is_available() else 'cpu'
out = HERE / 'runs' / args.set
out.mkdir(parents=True, exist_ok=True)
load = lambda name: [json.loads(line) for line in open(HERE / 'data' / args.set / name, encoding='utf-8')]
train, test = load('train.jsonl'), load('test.jsonl')
if args.trial:
    train, test = train[:args.trial], test[:4]

tokenizer = AutoTokenizer.from_pretrained(BASE)
model = AutoModelForCausalLM.from_pretrained(BASE, dtype=torch.float32).to(device)
print(f'{device}, {torch.get_num_threads()} threads, {len(train)} to train on, {len(test)} held out')
print('linear layers:', dict(Counter(name.split('.')[-1] for name, layer in model.named_modules() if isinstance(layer, torch.nn.Linear))))


def texts(row):
    prompt = tokenizer.apply_chat_template(row['messages'][:-1], tokenize=False, add_generation_prompt=True)
    full = tokenizer.apply_chat_template(row['messages'], tokenize=False)
    assert full.startswith(prompt), 'chat template changed shape'
    return prompt, full[len(prompt):]


def ask(net, row):
    ids = tokenizer(texts(row)[0], return_tensors='pt', add_special_tokens=False).input_ids.to(device)
    with torch.no_grad():
        made = net.generate(ids, max_new_tokens=64, do_sample=False, repetition_penalty=1.05)
    return tokenizer.decode(made[0, ids.shape[1]:], skip_special_tokens=True).strip()


def run(net, label):
    net.eval()
    started, replies = time.time(), []
    for n, row in enumerate(test):
        replies.append(ask(net, row))
        if n % 20 == 19:
            print(f'  {label}: {n + 1}/{len(test)} answered, {time.time() - started:.0f}s', flush=True)
    return replies


def report(replies):
    right, total = Counter(), Counter()
    for row, reply in zip(test, replies):
        kind = row['meta']['kind']
        total[kind] += 1
        right[kind] += bool(DECLINES.search(reply)) == row['meta']['declines']
    for kind in total:
        print(f'  {right[kind]:3}/{total[kind]:<3} declined or answered as it should: {kind}')
    print(f'  {sum(right.values())}/{sum(total.values())} overall')


def encode(row):
    prompt, answer = texts(row)
    p = tokenizer(prompt, add_special_tokens=False).input_ids
    a = tokenizer(answer, add_special_tokens=False).input_ids
    return {'input_ids': p + a, 'labels': [-100] * len(p) + a}


def collate(batch):
    longest = max(len(item['input_ids']) for item in batch)
    pad = lambda ids, fill: ids + [fill] * (longest - len(ids))
    return {
        'input_ids': torch.tensor([pad(item['input_ids'], tokenizer.pad_token_id) for item in batch]),
        'attention_mask': torch.tensor([pad([1] * len(item['input_ids']), 0) for item in batch]),
        'labels': torch.tensor([pad(item['labels'], -100) for item in batch]),
    }


before = [] if args.trial else run(model, 'before')
if before:
    report(before)

lora = get_peft_model(model, LoraConfig(task_type='CAUSAL_LM', r=args.rank, lora_alpha=2 * args.rank, lora_dropout=0.05, target_modules='all-linear', bias='none'))
lora.print_trainable_parameters()

train_set, test_set = [encode(row) for row in train], [encode(row) for row in test]
sizes = [len(item['input_ids']) for item in train_set]
print(f'tokens per example: mean {sum(sizes) // len(sizes)}, longest {max(sizes)}')

trainer = Trainer(
    model=lora,
    args=TrainingArguments(
        output_dir=str(out / 'checkpoints'), num_train_epochs=1 if args.trial else args.epochs, learning_rate=2e-4, weight_decay=0.01, lr_scheduler_type='cosine', warmup_steps=10,
        per_device_train_batch_size=4, per_device_eval_batch_size=4,
        logging_steps=1 if args.trial else 10, eval_strategy='no' if args.trial else 'epoch', save_strategy='no', report_to='none', seed=7,
    ),
    train_dataset=train_set, eval_dataset=test_set, data_collator=collate,
)
started = time.time()
trainer.train()
steps = trainer.state.global_step
print(f'{steps} steps in {time.time() - started:.0f}s, {(time.time() - started) / steps:.1f}s a step')
if args.trial:
    raise SystemExit

after = run(lora, 'after')
print('BEFORE')
report(before)
print('AFTER')
report(after)
json.dump({
    'base': BASE, 'set': args.set, 'device': device, 'versions': {'torch': torch.__version__, 'transformers': transformers.__version__, 'peft': peft.__version__},
    'log': trainer.state.log_history,
    'rows': [{**row['meta'], 'wanted': row['messages'][-1]['content'], 'before': b, 'after': a} for row, b, a in zip(test, before, after)],
}, open(out / 'before_after.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)

lora.save_pretrained(out / 'adapter')
merged = lora.merge_and_unload()
merged.save_pretrained(out / 'merged')
tokenizer.save_pretrained(out / 'merged')
print('saved', out)
