#!/usr/bin/env python3
"""Static integrity check for KACAURUS ZAV PACK V1.2.5 UPDATE."""
from pathlib import Path
import json, sys

ROOT = Path(__file__).resolve().parent
required = [
    "README.md", "00_BACA_DULU.md", "CLAUDE.md", "AGENTS.md", "BOOTSTRAP_PROTOCOL.md",
    "rules/00_OVERRIDE_ZAV_V1.2.5.md", "skills/kacaurus-animation-style/SKILL.md",
    "install_skills.sh", "KACAURUS_ZAV_ACTIVATION.md", "claude_commands/KacaurusV1.2.5.md", "references/source_video/reference_video_original.mp4",
    "references/reference_catalog.json", "references/schemas/reference_record.schema.json",
    "configs/character_config.json", "configs/texture_config.json", "configs/material_config.json",
    "configs/shader_profiles.json", "configs/lighting_profiles.json", "configs/physics_config.json",
    "configs/camera_profiles.json", "configs/environment_config.json", "configs/render_config.json", "configs/schemas/character_config.schema.json", "configs/schemas/texture_config.schema.json",
    "configs/schemas/material_config.schema.json", "configs/schemas/shader_profiles.schema.json", "configs/schemas/lighting_profiles.schema.json",
    "configs/schemas/physics_config.schema.json", "configs/schemas/camera_profiles.schema.json", "configs/schemas/environment_config.schema.json",
    "configs/schemas/render_config.schema.json",
    "project_template/package.json", "project_template/src/physics.ts",
    "project_template/src/Scene3D.tsx", "project_template/src/Character.tsx",
    "project_template/src/World.tsx", "project_template/tools/build_script.py",
    "docs/ARCHITECTURE.md", "docs/INSTALLATION.md", "docs/CHANGELOG.md", "docs/BUILD_AUDIT_REPORT.md",
]
errors = []
for rel in required:
    if not (ROOT / rel).is_file():
        errors.append(f"missing required file: {rel}")

# Validate all JSON documents in the pack.
json_count = 0
for path in ROOT.rglob("*.json"):
    try:
        json.loads(path.read_text(encoding="utf-8"))
        json_count += 1
    except Exception as exc:
        errors.append(f"invalid JSON {path.relative_to(ROOT)}: {exc}")

# Validate modular config shape against documented required top-level keys.
config_required = {
    "character_config.json": ["schema_version", "identity_lock", "style", "base_character"],
    "texture_config.json": ["schema_version", "enabled", "required", "pipeline", "material_profiles"],
    "material_config.json": ["schema_version", "default_model", "properties", "rules"],
    "shader_profiles.json": ["schema_version", "default_profile", "profiles"],
    "lighting_profiles.json": ["schema_version", "scene_adaptive", "requirements", "profiles"],
    "physics_config.json": ["schema_version", "enabled", "required", "systems", "validation"],
    "camera_profiles.json": ["schema_version", "aspect_ratio", "profiles"],
    "environment_config.json": ["schema_version", "story_driven", "environment_selection"],
    "render_config.json": ["schema_version", "width", "height", "fps", "deterministic"],
}
for filename, keys in config_required.items():
    path = ROOT / "configs" / filename
    if path.exists():
        try:
            data = json.loads(path.read_text(encoding="utf-8"))
            for key in keys:
                if key not in data:
                    errors.append(f"config missing key {key}: configs/{filename}")
        except Exception:
            pass

# Validate reference catalog, image paths and IDs.
catalog_path = ROOT / "references/reference_catalog.json"
if catalog_path.exists():
    try:
        catalog = json.loads(catalog_path.read_text(encoding="utf-8"))
        refs = catalog.get("references", [])
        ids = [r.get("reference_id") for r in refs]
        if len(ids) != len(set(ids)):
            errors.append("duplicate reference_id in reference_catalog.json")
        if not refs:
            errors.append("reference catalog is empty")
        for r in refs:
            rel = r.get("image", "")
            image_path = ROOT / "references" / rel
            if not rel or not image_path.is_file():
                errors.append(f"missing reference image for {r.get('reference_id')}: {rel}")
            elif image_path.suffix.lower() == ".png":
                if image_path.read_bytes()[:8] != b"\x89PNG\r\n\x1a\n":
                    errors.append(f"invalid PNG signature: {rel}")
            analysis = ROOT / "references/analysis" / (str(r.get("reference_id", "")).lower() + ".json")
            if not analysis.is_file():
                errors.append(f"missing per-reference JSON: {analysis.relative_to(ROOT)}")
    except Exception as exc:
        errors.append(f"catalog check failed: {exc}")

frame_files = list((ROOT / "references/source_video_frames").glob("*.png")) if (ROOT / "references/source_video_frames").exists() else []
if len(frame_files) < 10:
    errors.append(f"expected at least 10 extracted frames, found {len(frame_files)}")

# Validate activation command and installer are present and mention exact invocation.
activation = ROOT / "KACAURUS_ZAV_ACTIVATION.md"
command = ROOT / "claude_commands/KacaurusV1.2.5.md"
installer = ROOT / "install_skills.sh"
for path, token in [(activation, "KACAURUS ZAV"), (command, "/KacaurusV1.2.5"), (installer, "KacaurusV1.2.5.md")]:
    if path.exists() and token not in path.read_text(encoding="utf-8"):
        errors.append(f"activation token missing in {path.relative_to(ROOT)}: {token}")

if errors:
    print("PACK FAILED")
    for e in errors:
        print(" -", e)
    sys.exit(1)

print(f"PACK OK | JSON valid: {json_count} | video reference frames: {len(frame_files)} | catalog references: {len(refs)}")
print("NOTE: This is static package validation only; it does not prove dependency installation, build, physics integration or MP4 rendering.")
