# Neon Grand Prix vehicles

The driver and six kart finishes use these uploaded models under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

- [security breach GoKarts](https://sketchfab.com/3d-models/security-breach-gokarts-408e61b274b54fa1826f660d8996bbe1) by [spikye09](https://sketchfab.com/spikye09). The six finishes share a simplified chassis. The original base colour textures are packed into one atlas.
- [Racer](https://sketchfab.com/3d-models/racer-df57ef51606047e5aa8cbf39be7dd6ca) by [Burhan](https://sketchfab.com/Burhan3D). The skeleton is posed for driving, scaled into the seat and baked with game lighting.

The game uses the combined geometry for its WebGL cameras and the selection card renders. To regenerate, place the two original exports in a directory and run the following from the repository root with Blender 4.3, Python, NumPy and Pillow.

```sh
blender -b -t 2 -P scripts/garage.py -- /path/to/exports
python3 scripts/garage-paint.py /path/to/exports/security_breach_gokarts.glb
```
