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

- **The recipes are generated.** Never edit a mirrored recipe by hand: the next sync overwrites it.
  Change the importer or the sources configuration instead; a fix to the content itself goes
  upstream.
- **Every source is listed in the sources configuration**, including the ones that must never be
  mirrored, which are marked as forbidden with the reason. Look a source up there before adding it.
- **A source is mirrored only under a license that permits redistribution.** Content with no
  license, or a license that forbids redistribution, is forbidden. Each recipe carries its upstream
  license text and copyright notice, and names the upstream repository and commit it came from;
  under Apache-2.0 every converted file also says it was changed.
- **Never imply endorsement.** A namespace, recipe or description names its origin plainly ("from
  stablyai/orca") and never reads as the upstream author's own product. Never use "Claude" or
  "Anthropic" as a namespace or recipe name: Anthropic's trademark guidelines require written
  permission.
- **This repository is public.** Every recipe, commit and pull request here is public, so examples
  use fictional people, projects and paths (such as `/home/ada`).
