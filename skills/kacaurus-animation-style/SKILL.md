---
name: kacaurus-animation-style
description: Produces universal stylized 3D storytelling animation using the KACAURUS ZAV pack, Remotion and Three.js. Use for story-driven character animation, scene generation, audio-synchronized episodes, material textures, adaptive shaders, deterministic motion and physics-aware interactions.
---

# KACAURUS ZAV Animation System

This skill describes a reusable production system, not one fixed story or environment.

## Mandatory bootstrap
Read `BOOTSTRAP_PROTOCOL.md`, `CLAUDE.md`, `AGENTS.md` and `rules/00_OVERRIDE_ZAV_V1.2.5.md`. Run `python3 verify_pack.py`. Do not claim environment/build success based on package validation alone.

## Visual identity
- Primary identity evidence: `references/reference_catalog.json` and its linked extracted image files (bundled with this skill). The original source video is retained at the pack root: `references/source_video/reference_video_original.mp4`.
- Inspect images directly. JSON is structured metadata, not a replacement for image inspection.
- Preserve observed head/body proportions, face geometry, hair silhouette, stylized surface language and stable costume identifiers. Do not infer unseen sides/details.
- Keep stylized/toon character shading. Do not convert characters to photorealistic humans.
- Ignore embedded social-platform watermarks, handles, logos and captions as design elements.

## Universal story engine
Build locations, props, wardrobe variants, lighting, weather, camera and scene rhythm from the current story. The old example kitchen, counter, school courtyard and rain scenes are examples only, not required presets. Support single or multiple characters and any genre that can be represented by the available engine.

## Mandatory texture pass
Every visible asset needs a material-appropriate surface treatment. Consider base color, roughness variation, deterministic procedural noise, micro-scratches, dirt, stains, bump/normal detail, wear and age where appropriate. Keep the detail stylized and controlled. Do not paste arbitrary photos onto objects. Use `configs/texture_config.json` and `configs/material_config.json`.

## Adaptive shader and lighting
Select scene profiles from `configs/shader_profiles.json` and `configs/lighting_profiles.json`. Preserve toon character shading while adapting environment/material appearance to the scene. Keep key-light direction and contact shadows coherent within a scene.

## Mandatory physics and motion
Every relevant action must be checked for collision, gravity, contact, momentum/inertia, rigid-body behavior, hand-object attachment, ground contact and secondary motion. `project_template/src/physics.ts` provides deterministic helpers, but helper presence alone does not mean every scene uses them. Trace and implement call sites for the current scene, then inspect keyframes. Avoid unseeded randomness and stateful time-dependent simulations.

## Remotion workflow
1. Parse story and audio; preserve narration exactly.
2. Build scene/shot breakdown and stable character IDs.
3. Select or create story-specific environments and props.
4. Apply mandatory material/texture pass.
5. Apply adaptive shader and lighting.
6. Implement physics-aware interactions and character acting.
7. Align audio, captions and lip-sync.
8. Render test stills and inspect critical interactions.
9. Render with deterministic frame-based motion and appropriate concurrency.
10. Verify output file, dimensions, frame rate, audio duration and frame integrity.

## Existing template
Use `project_template/` as the retained starting point. It contains a legacy example episode and scene-specific components. Do not assume every legacy component is already universal. Generalize or extend components incrementally and preserve compatibility with locked dependencies unless a tested change is necessary.

## Honest reporting
Mark each check PASS, FAIL or NOT RUN. Do not claim a skill was installed, a build passed, physics is integrated, or an MP4 rendered unless verified.
