# the-market

A [sous](https://github.com/sous-io/sous) recipe repository that mirrors agent content published
outside sous (skills, subagents and plugins from other tools' registries and marketplaces) and
repackages it as sous recipes, so a sous project can subscribe to it like any other recipe.

Every recipe here is generated, except `the-market/about`. Twice a day a workflow reads a list of upstream sources, checks
each one for changes, converts what changed into recipes, and publishes them. Each recipe says
where it came from: the upstream repository, the commit it was taken from, and the license it is
published under, with that license's text beside it.

This repository is not affiliated with, or endorsed by, the authors of the content it mirrors. To
change a mirrored skill, propose the change upstream; a change made here is overwritten by the next
sync.

## What is published here

| Namespace | Source | License |
|-----------|--------|---------|
| `orca` | 10 agent skills of the Orca IDE, from [stablyai/orca](https://github.com/stablyai/orca) | MIT, and also Apache-2.0 for the two emulator skills |
| `anthropic` | 18 skills from [anthropics/skills](https://github.com/anthropics/skills) | Apache-2.0 |
| `anthropic` | 44 Claude Code plugins from [anthropics/claude-plugins-official](https://github.com/anthropics/claude-plugins-official) | Apache-2.0 |

`the-market/about` is this repository's own recipe, written by hand: one short memory that tells an
agent what The Market is and how to use it.

- **We are not Anthropic.** The `anthropic` namespace is a convenience for sous users; it is not
  made, endorsed or sanctioned by Anthropic. See
  [recipes/anthropic/README.md](recipes/anthropic/README.md).
- The Orca skills are short: each one has the agent read the full guide from the Orca app installed
  on the machine, so they need Orca.
- A plugin recipe reaches only projects that use Claude Code. `frontend-design` and `skill-creator`
  exist upstream both as a skill and as a plugin; the plugins are `anthropic/frontend-design-plugin`
  and `anthropic/skill-creator-plugin`.

## Using it

In any project that has a sous config:

```bash
sous repo add https://github.com/sous-io/the-market
sous subscription add the-market/about           # tells your agents what The Market is
sous subscription add orca                       # every Orca skill
sous subscription add anthropic/pdf              # one skill
sous subscription add anthropic/commit-commands  # one plugin
```

Pick single recipes from `anthropic` rather than subscribing to the whole namespace: that installs
all 62, including plugins that run hooks and start servers. `sous recipe list` shows them all.

Adding a repository is what trusts it, so read a repository before you add it.

## How the mirror works

- `market/sources.jsonc` lists every upstream source: where it is, its license, and which items are
  mirrored, left out (`excluded`) or must never be mirrored (`forbidden`), with the reason. Comments
  in the file explain each setting. A source's license is settled when it is added; the sync does not
  check licenses.
- `market/sync.mjs` reads each source at its newest commit and rewrites the recipes whose content
  changed. Changed text raises a recipe's patch version, and an added or removed file its minor
  version. It never raises a major version.
- `.github/workflows/market-sync.yml` runs it twice a day, checks the result and publishes it.
- Every mirrored recipe declines proposed changes (its `submissions` block) and names the upstream
  folder to propose them in. A pull request that edits one fails its check, unless it also changes
  `market/`, which is how a change to the importer or the sources reaches the recipes.
- What needs a person goes into one issue, "The market sync needs attention": a new Anthropic item to
  add or refuse, an item that was removed upstream, or a failure. New Orca skills are mirrored without
  asking.

To add a source, add it to `market/sources.jsonc`, describe its namespace and list its recipe folder
in `sous.repo.yaml`, add it to the table above, and run:

```bash
node market/sync.mjs --source <id>
node --test market/sync.test.mjs
sous repo release --check
```

## Working on it

Contribution instructions in this repository are written for agents: `CONTRIBUTING.md` says why.
This repository is also a sous project, so run `sous build` after cloning: it compiles the agent
instructions and skills from the sources in `.sous/`.

## License

The code in this repository (the sync workflow and the scripts in `market/`) is under the Apache License 2.0, in
`LICENSE`. Each mirrored recipe keeps its upstream license, which the recipe's own folder carries
and the table above names.
