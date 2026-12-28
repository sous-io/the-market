# the-market

A [sous](https://github.com/sous-io/sous) recipe repository that mirrors agent content published
outside sous (skills, subagents and plugins from other tools' registries and marketplaces) and
repackages it as sous recipes, so a sous project can subscribe to it like any other recipe.

Nothing here is written by hand. A scheduled workflow reads a list of upstream sources, checks
each one for changes, converts what changed into recipes, and publishes them. Each recipe says
where it came from: the upstream repository, the commit it was taken from, and the license it is
published under, with that license's text beside it.

This repository is not affiliated with, or endorsed by, the authors of the content it mirrors. To
change a mirrored skill, propose the change upstream; a change made here is overwritten by the next
sync.

## What is published here

| Namespace | Source | License |
|-----------|--------|---------|
| `orca` | The agent skills of the Orca IDE, from [stablyai/orca](https://github.com/stablyai/orca) | MIT, and Apache-2.0 for the two emulator skills |

No recipe has been published yet.

## Using it

In any project that has a sous config:

```bash
sous repo add https://github.com/sous-io/the-market
sous subscribe orca
sous build
```

Adding a repository is what trusts it, so read a repository before you add it.

## Working on it

Contribution instructions in this repository are written for agents: `CONTRIBUTING.md` says why.
This repository is also a sous project, so run `sous build` after cloning: it compiles the agent
instructions and skills from the sources in `.sous/`.

## License

The code in this repository (the sync workflow and its scripts) is under the Apache License 2.0, in
`LICENSE`. Each mirrored recipe keeps its upstream license, which the recipe's own folder carries
and the table above names.
