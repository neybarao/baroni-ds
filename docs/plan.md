# Plan

Status: **draft, awaiting review.** No development starts until the plan is approved.

## Step 1. Foundation

- Monorepo layout: a tokens package, a components package and docs.
- Confirm technical decisions (see [decisions.md](decisions.md)).
- Naming conventions for tokens, components, attributes and events.
- Agent-first conventions (for example `AGENTS.md` and a component manifest).
- Atomic Design folder structure.

## Step 2. Tokens

- Primitive and semantic colors, light and dark modes, in OKLCH.
- Typography, spacing, radius, shadows, breakpoints, motion and z-index.
- Sync with Figma Variables (direction depends on the source-of-truth decision below).

## Step 3. Milestone 1 atoms

- Buttons: primary, secondary, tertiary, ghost and link, with all states.
- All form elements.
- Delivered in Figma and in code, linked to each other, using Baroni Icons.

## Step 4. Docs and distribution

- Documentation in this GitHub repository.
- Private, versioned package.

## Open questions

1. **Source of truth for tokens:** Figma Variables or files in this repository?
2. **Figma plan tier:** which plan is in use, and does it include Code Connect?
3. **Baroni Icons format:** how are the icons delivered (SVG files, sprite, package, other)?
4. **Monospace font:** which one (Geist Mono is a candidate)?
5. **Private registry:** which one (for example GitHub Packages)?
6. **License type:** which commercial license will the system use?
