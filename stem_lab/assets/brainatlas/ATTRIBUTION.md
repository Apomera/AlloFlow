# Brain Atlas 3D model attribution

## Brain, Male (NIH 3D entry 3DPX-020960)

- Creator: Human Reference Atlas (HRA)
- Source: https://3d.nih.gov/entries/3DPX-020960
- Source file: `3d-vh-m-allen-brain.glb`, version 1.01
- License: Creative Commons Attribution 4.0 International (CC BY 4.0)
- License text: https://creativecommons.org/licenses/by/4.0/
- Published by NIH 3D on August 5, 2025

The source describes a 141-structure whole human brain derived from the Allen human brain reference atlas (Ding et al., 2016), mirrored to form a whole brain and resized for the Visible Human reference bodies.

AlloFlow modification notice: the source GLB was losslessly optimized and encoded with `EXT_meshopt_compression` and `KHR_mesh_quantization` for faster web delivery. Anatomical structures and their source names were retained; no anatomical geometry was intentionally changed. The optimized file is named `alloflow-brain-atlas-meshopt.glb`.

Further adaptations made when the atlas uses the model (the model file itself is not changed by them):

- The 2D plates and slices (`BRAIN_ATLAS_PLATES` in `stem_lab/stem_tool_brainatlas.js`) are derived from this model. `dev-tools/build_brainatlas_plates.cjs` squares the model to its midline (a turn of about 2.7 degrees), renders four outside views, cuts 12 coronal, 9 axial and 8 sagittal sections plus three enlarged brainstem cuts and one level cut for the visual pathway (left hemisphere, shown mirrored for the right), then simplifies and recolors the outlines.
- In the bundled file the `_L` and `_R` suffixes are on opposite sides from the anatomy, and eight structures carry each other's names. The atlas corrects both when it loads the model; the list is `BRAIN_ATLAS_MODEL_NAME_FIXES` in the same file. Some long source names are also shown in a shorter form.
- White matter tract courses, in 2D and in 3D, are original AlloFlow teaching sketches. The 3D courses were placed by hand so that they run through the white matter of this model. They are not part of the source model, and they are not a scan of one person.
- In the circuit and clinic views, arteries, cranial nerves, signal routes, dashed areas and body-part icons are original AlloFlow drawings placed by hand over this model. Artery territories and practice cases are simplified for teaching.
- In the stimulation, left and right, and chemical messenger views, the electrode sites, small cell groups (for example the raphe nuclei and the locus coeruleus), crossings and chemical routes are also original AlloFlow drawings placed by hand over this model. The model does not contain those cell groups. What a person reports, and the split-brain results, are simplified for teaching.
- In the sleep and EEG views, the electrode places and the dashed small cell groups are original AlloFlow drawings placed by hand over this model. The brain waves are made up for teaching and are not recordings. The brains before birth and the synapse are original AlloFlow drawings and are not derived from this model.
- The nerve cell, the growing connections, the pictures for popular ideas, and the person in the signal journeys are original AlloFlow drawings and are not derived from this model. The signal journeys place their stops and arrows by hand over this model; the arrows show the order of the stops, not the course of real fibers, and the times are rough averages. Curves and dots in these pictures are drawn for teaching and are not measured data.
- The function and blood-supply colors are AlloFlow teaching simplifications that give each structure one group. They are not part of the source model.

## Runtime libraries

- Three.js core, OrbitControls, and GLTFLoader r128 — MIT License. See `../../../vendor/three-r128/LICENSE.txt`.
- meshoptimizer decoder 1.2.0 — MIT License. See `../../../vendor/meshoptimizer/LICENSE.txt`.

The Brain Atlas interface also displays the model source and CC BY 4.0 attribution directly inside the 3D viewer.
