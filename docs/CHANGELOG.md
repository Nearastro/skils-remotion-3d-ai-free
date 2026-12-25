# Changelog — V1.2.5 UPDATE

## Upgrade from supplied v2.1
- Added the new user-supplied reference video to `references/source_video/`.
- Extracted 17 representative full-resolution frames at selected timestamps.
- Added per-frame JSON analysis, reference catalog and JSON schema.
- Added per-config JSON schema files and required-key checks to the package verifier.
- Added modular configs for character, texture, material, shader, lighting, physics, camera, environment and rendering.
- Added deterministic procedural micro-surface textures to the shared `OMesh` material path, with a wood profile assigned to table/chair components.
- Wired deterministic `springFollow` and `dropBounce` helpers into selected head-turn and money-prop motion paths.
- Added explicit universal-story, character-identity, texture, physics and adaptive-lighting priority rules.
- Replaced the old duplicated bootstrap instructions with a single explicit protocol and aligned `CLAUDE.md`, `AGENTS.md` and `00_BACA_DULU.md`.
- Updated the custom skill description and workflow to remove fixed story/environment assumptions.
- Replaced destructive skill installer behavior with a non-overwriting installer.
- Reworked package verification so it does not require a skill to be pre-installed on the current machine.

## Known limitations retained from v2.1
- The original project template still contains scene-specific example code and must be generalized per episode.
- Physics helper integration is partial: selected motion paths use deterministic helpers, but collision, full hand-object contact and all scene interactions are not universally simulated.
- Procedural micro-surface texture support is now present in the shared material helper, but specialized material profiles (e.g. concrete, fabric, metal, glass and asphalt) still need explicit assignment and per-asset review.
- Full dependency install, TypeScript build and WebGL render are environment-dependent and are not claimed by this changelog.


## Activation workflow update
- Added `KACAURUS_ZAV_ACTIVATION.md` so first-time users can trigger bootstrap with the single phrase `KACAURUS ZAV` instead of pasting a long prompt.
- Added `claude_commands/KacaurusV1.2.5.md` as the Claude Code custom slash command source.
- Updated `install_skills.sh` to safely install both the custom skill and `/KacaurusV1.2.5` command, with conflict detection and no silent overwrite.
- Updated the bootstrap entry documents and installation guide.
- Clarified that this is a Claude Code custom command/skill workflow, not an automatically created Claude plugin or guaranteed cross-chat memory feature.
