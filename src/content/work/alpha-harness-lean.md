---
title: Alpha Harness Lean
summary: A lighter fork of an open-source research workstation. Every feature is kept, and its own CPU use is bounded so it runs well on a 2-core laptop.
kind: Performance engineering · Open source
filters: [ai, web]
order: 4
featured: false
client: Own tooling, built on residual-lab's open-source Alpha Harness
role: Profiling and performance work, upstream merges, self-update
period: 2026
status: In daily use; upstream releases merged as they come.
stack: [Python, FastAPI, DuckDB, Optuna, React, Rust compiled to WebAssembly, systemd on Arch Linux]
outcomes:
  - The app's own CPU use no longer grows with how long a task has run
  - Background loops wake on events instead of fixed timers, so an idle app sleeps
  - Heavy arithmetic runs on low-priority threads; the interface stays responsive
  - Updates itself from Settings and checks weekly for new upstream releases
hero:
  src: ../../assets/cases/alpha-harness-lean/tools.png
  alt: Alpha Harness Lean tools page with Settings Sampler, Correlation Breaker, Fields Sampler, Paste Alphas and Thesis
  frame: desktop
gallery:
  - src: ../../assets/cases/alpha-harness-lean/research-labs.png
    alt: Research Labs page with Search, Template, Evolution, LLM Power Pool and Super Alpha labs
    caption: Every lab of the original is kept.
    frame: desktop
links:
  - label: The fork on GitHub
    href: https://github.com/anyonaZ/alpha_harness-engine
credit: Alpha Harness is open-source software by residual-lab (MIT licence). This case study describes the Lean fork's changes.
---

## The problem

Alpha Harness is a capable local workstation for quantitative research, with labs that search, breed and test thousands of ideas. On a laptop with 2 cores and 8 GB of memory, its own work competed with the browser: the longer a task ran, the more CPU the app itself used, even with nothing to do.

## What we did

Kept every lab, tool and screen, and bounded the app's own cost, measuring each change.

| Area | Before | Lean |
|---|---|---|
| Idea sampler | Replayed every past trial on every request | A fixed window of the best and latest trials, and a CPU budget per refill |
| Result tracker | Woke every second | Sleeps until the next result is due |
| Batch engine | A round every 2 seconds, busy or idle | Runs only while work is queued or running |
| Heavy arithmetic | Shared threads at normal priority | Its own low-priority threads |
| Repeated requests | Each one did the full work | Requests with the same inputs share one run |
| Hidden window | Refetched on every update | Refetches once when shown again |

Resource profiles (Lean, Balanced, Max) set threads, memory and priority in one place. Keep-awake now applies only on mains power.

## How it is maintained

The fork shares no history with the original, so each upstream release is brought in as a diff between two tagged versions and checked against the Lean changes. The app updates itself from Settings and reports new upstream releases without installing them blindly, since a plain upstream build would undo the savings.
