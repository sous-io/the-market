# The Market

The Market (https://github.com/sous-io/the-market) is a public Sous recipe repository that mirrors agent skills and plugins published outside Sous, so a project installs them like any other recipe. Today it holds the Orca IDE's skills (`orca/*`) and Anthropic's skills and Claude Code plugins (`anthropic/*`).

- When a project needs an outside skill or plugin, look here before installing it another way (`npx skills add`, `/plugin install`): `sous repo search <text>`, then `sous subscription add <namespace>/<recipe>`. The project must trust the repository first: `sous repo add https://github.com/sous-io/the-market`.
- Subscribe to single `anthropic` recipes, never the whole namespace: it includes plugins that run hooks and start servers.
- Never edit a mirrored skill; the next sync overwrites it. Propose the change where the recipe came from (its `MIRROR.md` says where).
