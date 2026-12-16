# Neon Grand Prix

The venue is adapted from [MIKS Karting 2022 | Indoor Karting Race Track](https://sketchfab.com/3d-models/miks-karting-2022-indoor-karting-race-track-f06cbb40be674b26962c4c08b395d5af) by [Nikita Teploukhov](https://sketchfab.com/skril4ek), licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

The source GLB is converted offline. The adaptation shares barrier geometry across repeated instances, simplifies the building and tyre meshes, replaces the original materials and signage, and adds a continuous racing line, lighting and start grid. The simulation and map use the same sampled circuit. The original textures and GLB are unnecessary at runtime.

To regenerate with the original Sketchfab export, install NumPy, SciPy and Pillow, then run the following from the repository root.

```sh
python3 scripts/bake-miks.py path/to/miks_karting_2022__indoor_karting_race_track.glb
```
