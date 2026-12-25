# Reference asset + JSON dual system

The original reference video is retained at `references/source_video/reference_video_original.mp4`. Seventeen stills are extracted to `references/source_video_frames/`. Each has a matching JSON record in `references/analysis/`, and all records are indexed in `references/reference_catalog.json`.

Claude must:
1. Open and inspect each referenced image, not just read JSON.
2. Check the `image` relative path from the `references/` directory.
3. Use JSON as searchable metadata and constraints, not as visual evidence replacement.
4. Treat frame descriptions as observations of the sampled frame only; do not infer hidden/back-side geometry.
5. Exclude embedded creator handles, social logos, watermarks and subtitles from character identity.
6. Reuse the catalog for later episodes and add new records only when supported by actual source assets.
