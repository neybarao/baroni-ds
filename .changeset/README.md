# Changesets

Every change that affects a published package gets a changeset: run `npm run changeset`, pick the packages, the bump (patch, minor, major, following SemVer) and write one line for the changelog.

`npm run version-packages` turns the pending changesets into new versions and `CHANGELOG.md` entries. Publishing to GitHub Packages is not enabled yet.

Deprecations stay for at least one major version before removal (D34): mark the token or API as deprecated in a minor release, remove it in a later major.
