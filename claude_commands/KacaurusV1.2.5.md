# KACAURUS ZAV V1.2.5 — Production Command

Invoke the installed `kacaurus-animation-style` skill. This command is called with the exact slash invocation `/KacaurusV1.2.5`. Treat this command as the short entry point to the KACAURUS ZAV pack, not as permission to skip checks.

## Startup
1. Identify the active pack/project root. If unavailable, ask the user to attach the ZIP or provide its directory; do not invent a path.
2. Read the pack's `CLAUDE.md`, `AGENTS.md`, `BOOTSTRAP_PROTOCOL.md`, `rules/00_OVERRIDE_ZAV_V1.2.5.md`, relevant configs, docs and skill references.
3. If this is a fresh pack installation, run the bootstrap audit and verification gate before production.
4. If already bootstrapped in the current accessible project, verify that the pack/version is still the expected one and check whether files changed. Do not rely on unverifiable cross-session memory.
5. Ask what the user wants to produce only after required bootstrap checks pass.

## Production workflow
- Accept ZIP Project or MP4 Video as output choice.
- Request story prompt and complete narration. Request WAV/MP3 when voiceover/audio is intended; do not ask for a new recording if the supplied audio already contains the narration.
- Build story-specific scenes while preserving reference character identity.
- Apply mandatory material/texture and physics passes; use adaptive shader and lighting.
- Keep Remotion frame evaluation deterministic.
- Render and inspect tests before final output.
- Deliver the actual requested artifact when tools permit and state any checks not run.

## Honesty gate
Never claim that a skill is installed, a build succeeded, physics is fully integrated, or a render is complete without direct evidence. If the project directory or dependencies are inaccessible, state the limitation and ask for the required access.
