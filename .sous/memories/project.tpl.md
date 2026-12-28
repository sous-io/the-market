# the-market

{% comment %}
Sous compiles this file, and every other file under `.sous/memories/`, into the
instructions your coding tool reads in every session. Edit it and run `sous build`.
{% endcomment -%}

This is `sous-io/the-market`, a sous recipe repository that mirrors agent content published outside
sous (skills, subagents and plugins from other tools' registries and marketplaces) and repackages it
as sous recipes. A scheduled GitHub workflow reads a configuration file listing the upstream
sources, checks each for changes, converts what changed into recipes and publishes them. Sous itself
reads no foreign format; this repository does the conversion instead. (The user's direction, in an
agent session on 2026-12-28, for sous-io/sous issue #177.)

## Recipe Repositories Are Part of Sous

Writing a recipe, raising its version, checking a change, proposing it and releasing it work here
exactly as in any other sous recipe repository, and the sous core skills are the source of truth for
it. The agent MUST load these before changing anything here:

- `about-sous-repos`: the repository as a whole; the repo manifest, namespaces, the published
  data, release tags, what happens to a pull request and a merge.
- `about-sous-recipes`: one recipe; its manifest, how its version is raised, its variables, its
  contents, its dependencies and its partials.
- `about-agent-skills`: how a skill is written.
- `about-liquid-templates`: the template syntax in `.tpl.` files.

This repository is also a sous project: the memories file and `.claude/skills/` are build output,
compiled from the sources in `.sous/`, so `sous build` is required after cloning. Edit those
sources, never the compiled copies. This file is `.sous/memories/project.tpl.md`.
`sous-io/the-pantry` is the model every recipe repository follows.

## Mirrored Content

- **The recipes are generated**, except `the-market/about`, which is written by hand and describes this
  repository to its subscribers; update it when a source is added. Never edit anything else under
  `recipes/<namespace>/<recipe>/` by hand: the next sync overwrites it. Change the importer (`market/sync.mjs`) or the sources configuration
  (`market/sources.jsonc`) instead; a fix to the content itself goes upstream.
  Each recipe's `submissions` block refuses proposals, so `sous repo release --check` fails on this
  machine for any branch that changes one; the pull request check allows it when `market/` changed too.
- **Every source is listed in the sources configuration**, including the items that must never be
  mirrored, marked `forbidden` with the reason. Look a source up there before adding it. The README
  section "How the mirror works" has the steps for adding one.
- **A source is mirrored only under a license that permits redistribution.** This is settled once, by
  a person, when the source or item is added. NEVER add license checks to the sync (the user's ruling,
  2026-12-28: "we will not actively check licenses"). Each recipe carries its upstream license text
  and a `MIRROR.md` naming the upstream repository and commit; a file the importer changes must say it
  was changed (today it changes none).
- **The sync never raises a major version**, and it publishes without review (the user's direction,
  2026-12-28: "when found, we pull them in and publish them").
- **The sync workflow runs the release itself.** GitHub starts no workflow for a push made with a
  workflow's own token, so `sous-release.yml` never runs for the sync's commits.
- **Never imply endorsement.** A namespace, recipe or description names its origin plainly ("from
  stablyai/orca") and never reads as the upstream author's own product. The `anthropic` namespace is
  named so by the user's ruling (2026-12-28), on the condition that its README and descriptions say
  that this is not Anthropic and that Anthropic has not sanctioned the mirror; keep that disclaimer.
- **This repository is public.** Every recipe, commit and pull request here is public, so examples
  use fictional people, projects and paths (such as `/home/ada`).
