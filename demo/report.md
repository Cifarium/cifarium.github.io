# cifarium build report

Made by cifarium 0.0.1. Task `classify`, exit code 0.

## Result

**Chosen: all-minilm-l6-v2** (Xenova/all-MiniLM-L6-v2, q8 on the processor, license apache-2.0)

- Examples right: 19 of 20 (95%). The pass rate is 85%, so the margin is +10.0 points (one example is worth 5.0 points).
- On new texts: from 76.4% to 99.1% (the 95% interval for 19 of 20). **Warning:** these examples are too few to promise the pass rate of 85% on texts the build has not seen. Hold some examples back from the build and run `cifarium check --examples <file>` on them; four times as many examples make the interval about half as wide.
- First load: 51.2 MB = 27.5 MB engine + 6.1 KB data of the labels + 23.7 MB files of the model.
- Model load: 2.43 s.
- Per example: median 19.8 ms, 95th percentile 35.0 ms, first call 156.1 ms.
- Threads: 4, crossOriginIsolated.
- One thread: median 11.9 ms of 5 examples, as on a site without the isolation headers.
- Speed limit: none, `limits.max_latency_ms` is not set.

## Candidates, the lightest first

| model | recipe | first load | verdict | right | margin | reason |
|---|---|---:|---|---:|---:|---|
| all-minilm-l6-v2 | embed-centroid | 51.2 MB | passed | 19 of 20 | +10.0 points | got 19 of 20 examples (95%) |
| mobilebert-uncased-mnli | zero-shot | 55.2 MB | license |  |  | license unknown does not pass `license: permissive` |
| bge-small-en-v1.5 | embed-centroid | 62.2 MB | not-tried |  |  | a lighter model already passed |
| nli-deberta-v3-xsmall | zero-shot | 123.4 MB | not-tried |  |  | a lighter model already passed |
| multilingual-e5-small | embed-centroid | 162.9 MB | not-tried |  |  | a lighter model already passed |
| paraphrase-multilingual-minilm-l12-v2 | embed-centroid | 162.9 MB | not-tried |  |  | a lighter model already passed |
| embeddinggemma-300m | embed-centroid | 244.2 MB | license |  |  | license gemma does not pass `license: permissive` |
| mdeberta-v3-base-xnli | zero-shot | 382.5 MB | size |  |  | first load is 382.5 MB (355.0 MB model and 27.5 MB engine), over `limits.max_size_mb: 300` |

## Misses of all-minilm-l6-v2

By the line in `examples.jsonl`; the text of an example is not in this file.

- line 18: `new_card` 0.528 instead of `top_up` 0.444

## Settings and device

- Settings: `cifarium.yaml`, pass rate 85%, first load up to 300 MB, usual answer without a limit, license permissive, host bundle.
- Examples: 20 in `examples.jsonl`, labels `new_card`, `card_security`, `transfers`, `top_up`.
- Browser: Chrome 158 without a window. WebGPU adapter: intel gen-12lp.
- Threads of the engine: 4, crossOriginIsolated.
