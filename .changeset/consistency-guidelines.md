---
"@neybarao/baroni-components": patch
"@neybarao/baroni-tokens": minor
---

Add `motion.loop.{default,reduced}` and `button.spinner.{width,duration,duration-reduced}` tokens. `<baroni-button>` now takes every spinner and underline value from tokens, and the visually-hidden `.sr-only` class moved to `BaroniElement` so every component can use it. No visual change.
