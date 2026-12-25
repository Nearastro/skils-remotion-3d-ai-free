# Installation and verification

## Package-only check
From the pack root:
```bash
python3 verify_pack.py
```
This checks files, JSON syntax, reference paths, unique IDs and critical source files. It does not install dependencies or verify rendering.

## Runtime environment
- Node.js and npm
- FFmpeg
- Python 3
- Remotion dependencies in `project_template/package.json`
- Chromium/WebGL support for Remotion Three rendering
- Optional Whisper installation for word-level audio timestamps

Run `npm ci --legacy-peer-deps` in `project_template/` only in an environment with network/cache access. Do not modify locked dependency versions without a compatibility test.

## Skill installation
Review `install_skills.sh` first. It refuses to overwrite an existing custom skill. If the destination already exists, back it up and reconcile manually.

## Build/render status
Run package verification, dependency installation, TypeScript/build checks and a single-frame render separately. Report each result independently. A static package check is not a build test.


## One-line activation and Claude Code slash command
First-time bootstrap trigger: attach this pack and send `KACAURUS ZAV`. Follow `KACAURUS_ZAV_ACTIVATION.md`; do not paste the full master prompt.

For Claude Code, run from the extracted pack root:
```bash
bash install_skills.sh
```
The installer registers the skill at `~/.claude/skills/kacaurus-animation-style/` and the custom command at `~/.claude/commands/KacaurusV1.2.5.md` (or the directories specified by `CLAUDE_SKILLS_DIR` and `CLAUDE_COMMANDS_DIR`). Restart/reload Claude Code, then invoke `/KacaurusV1.2.5`. Existing different files are not overwritten; resolve conflicts manually.

This does not create a Claude plugin and does not guarantee persistent memory across unrelated chats. Keep the pack/project accessible to Claude when invoking the command.
