---
"@neybarao/baroni-components": patch
---

`baroni-radio-group` anchors its validation message on its own label, which passes focus to the selected (or first) radio. Firefox rejected an anchor inside another component's shadow root and then ignored every click until reload.
