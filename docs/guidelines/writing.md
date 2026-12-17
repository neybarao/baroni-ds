# Writing guidelines

## Language

- **English only** in code, tokens, docs, commit messages and changesets (D9).
- Plain, short sentences. Write for someone (or an agent) that has never seen the project.
- Use US spelling (`color`, `behavior`).

## Where things go

| Content | File |
| --- | --- |
| Short mandatory rules for agents | `AGENTS.md` |
| A decision and its reason | `docs/decisions.md` (next free `D<number>`, date, status) |
| How to do something | `docs/guidelines/*.md` |
| Token reference | `docs/tokens.md` |
| Roadmap and open questions | `docs/plan.md` |
| Goal, links and constraints | `docs/project-context.md` |
| A component's API | its `component.json` + JSDoc |
| What changed in a release | a changeset in `.changeset/` |

Never leave a decision only in a chat. If it changes how the system works, it goes into the decision log in the same commit.

## Decision log

- One row per decision: `| D<n> | Topic | Decision | Status |`.
- Status: `Decided`, `Approved by Ney (<date>)`, `Placeholder`, `Superseded by D<n>`, or `**to verify**`.
- Never delete or rewrite an old decision; supersede it with a new one and point to it.

## Commits

- Imperative mood, one line under about 72 characters: `Add baroni-text-field component`.
- Body (optional): what and why, not how.
- Push directly to `main`. No pull requests.

## Changesets

- One per change to a published package (`npm run changeset`).
- `patch`: fixes. `minor`: new components, tokens or attributes. `major`: removals and renames (after a deprecation period of at least one major, D34).
- Describe the change for someone who uses the package.

## Component strings

- Every user-facing string is an attribute with an English default (`loading-label="Loading"`).
- Sentence case for labels and messages; no trailing period on buttons and labels.
- Error messages say what happened and how to fix it.
