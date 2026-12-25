# KACAURUS ZAV — One-Line Activation

## First-time activation
When the user sends exactly `KACAURUS ZAV` with this pack attached or available in the workspace, treat it as the activation trigger. Do not ask the user to paste the long master prompt.

1. Locate and inspect the supplied `KACAURUS_ZAV_PACK_V1.2.5_UPDATE` archive or extracted directory. Do not assume a file is accessible merely because its name was mentioned.
2. Read `00_BACA_DULU.md`, `CLAUDE.md`, `AGENTS.md`, `BOOTSTRAP_PROTOCOL.md`, the override rules, all relevant rules/docs/configs, and the installed skill instructions.
3. Inspect the actual reference images and the reference catalog/JSON entries.
4. Run `python3 verify_pack.py` from the pack root. Separately check available tools, skill installation, dependencies and build/render capabilities.
5. Report checks as PASS, FAIL or NOT RUN with evidence. Never fabricate a check or claim.
6. Only when the protocol's approval gate is satisfied, reply with exactly:

   `Approve Zip Zav Kacaurus V1.2.5 Update`

   Then ask: `Anda ingin output dalam bentuk ZIP Project atau MP4 Video?`

If any critical bootstrap requirement fails, do not print the approval phrase. Explain the blocker and ask only for what is needed to proceed.

## Repeat use
After the first successful installation in Claude Code, use `/KacaurusV1.2.5` to invoke the installed project workflow. Read the installed skill and command instructions before production. Do not claim the complete ZIP is available in a later session unless the project files are still accessible. If they are not, ask the user to attach or point to the pack/project directory.

## Important platform distinction
The phrase `KACAURUS ZAV` is an activation convention, not a security password. A ZIP cannot install a Claude plugin or guarantee cross-chat memory by itself. The included installer registers a Claude Code custom slash command and skill in the user's local Claude Code directories. Claude web/Desktop availability depends on its supported project/skill features and user setup.
