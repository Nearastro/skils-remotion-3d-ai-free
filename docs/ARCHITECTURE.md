# Architecture

## Layers
- `references/`: original source video, extracted stills, per-frame JSON and catalog.
- `configs/`: story/character/material/render configuration. These are defaults and policy data, not proof that every setting is already consumed by runtime code.
- `rules/`: production requirements and priority rules.
- `skills/`: Claude-readable workflow skill.
- `project_template/`: retained Remotion + Three.js implementation and example episode.
- `verify_pack.py`: static package integrity and reference-link validation.

## Runtime status
The retained template contains a toon material helper, Canvas-generated textures, contact-shadow helper and deterministic frame-driven scene animation. This update adds a deterministic procedural micro-surface texture helper to `lib.tsx`, enables it on `OMesh` by default, assigns a wood profile to table/chair parts, and wires `springFollow` plus `dropBounce` into selected `Scene3D` motion paths. These are useful foundations, not a full physics simulation or complete material library. Collision, all hand-object interactions, cloth/hair simulation and every scene-specific physical behavior still require per-shot implementation and inspection.

The template also remains episode-example-oriented in parts (`Episode.tsx`, `Scene3D.tsx`, `World.tsx`, and `build_script.py`). Universal production requires scene/asset extensions driven by each episode. Keep this limitation visible in project reports.
