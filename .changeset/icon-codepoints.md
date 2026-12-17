---
"@neybarao/baroni-components": patch
---

`baroni-icon` draws each icon from its private-use codepoint instead of the ligature, so hyphenated names (`arrow-right`, `check-circle`) render in Safari/WebKit. `baroni-radio-group` anchors its validation message on its own label (focus moves on to the selected or first radio), so Firefox can focus it and the group keeps working after a blocked submit.
