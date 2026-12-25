# OVERRIDE — V1.2.5 (highest priority within pack)

This file supersedes conflicting legacy instructions and examples.

1. **Universal stories:** never hard-code kitchen, bus stop, rain, night, one palette, or one genre as universal defaults. Derive location, props, wardrobe variants, weather, lighting and camera from the supplied story.
2. **Character identity:** use the new user-supplied reference video and `references/reference_catalog.json` as the primary visual source. Preserve the observed stylized blocky-toon identity and character proportions. Do not infer unseen details. Separate identity traits from story-specific wardrobe and props.
3. **Reference integrity:** inspect the actual image referenced by each JSON record. Preserve source video and extracted frames. Platform marks, creator handles, captions and logos are not character design references; do not reproduce them.
4. **Texture is mandatory:** every scene must use material-appropriate surface treatment. Detail strength is adaptive and must not destroy stylized readability. Use deterministic procedural/image textures as appropriate.
5. **Physics is mandatory:** scene actions must account for collision, gravity, contact, momentum, object attachment and secondary motion. The existence of helper functions alone is not proof that a shot is physically correct. Validate each relevant interaction.
6. **Adaptive shaders and lighting:** character shading remains stylized/toon. Environment and material shading, lighting, atmosphere and grading follow scene context.
7. **Determinism:** all render-time animation must be a deterministic function of frame/time and stable seeds. Avoid unseeded randomness, wall-clock time and stateful simulation that changes on re-render. Cache or analytically evaluate simulations.
8. **Compatibility:** preserve existing working Remotion/Three.js architecture unless a verified reason requires change. Do not upgrade dependencies casually.
9. **Truthful status:** report tested, untested, failed and unavailable capabilities separately. Never issue bootstrap approval after a critical failure.
10. **No brand copying:** use the user's reference only to understand style and character design. Do not reproduce third-party logos, watermarks, creator handles or platform UI unless the user owns them and explicitly requests their inclusion.
