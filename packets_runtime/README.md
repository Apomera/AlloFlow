# Standalone Packets dependencies

The Packets pages load these files directly. The main AlloFlow app loads separate versions through its own release manifest.

On 2026-12-30 the public Packets site matched the local main snapshot at `e3d893e290` for these 13 source assets. The 12 files in `stem_lab/` started as byte-for-byte copies of those public files. They supply Accessible Typing Practice, ten STEM labs and graph accessibility. The staging app uses a different generation of some of these tools. Keeping the Packets copies here lets the standalone pages run with their matching dependencies while the shared app is under development.

Since 2027-01-01 the two Typing Practice modules share the learner flow, mastery and attempt rules, progress handling and return formats. The standalone module also exposes `assignmentKeyboard` for the self-contained take-home file. The Packets host handles its own launch fragment and browser save. Keep those differences when updating either module. Verify both hosts with the same completed, interrupted and practice-only examples in `tests/typingpractice_continuity.test.js`.

`packets_results_reader.js` started from the same snapshot. It retains typing metrics when reopening a bundle and preserves the recorded time and duration of typing work in student Backpacks. The results page, My Progress and the classroom progress console use this reader. Its Story Trail session fields, filters, instructional groups and reports are shared with the app reader. Keep those functions in sync when changing the Story Trail result format. In both readers, a practice-only typing result retains its accuracy and support information without contributing scored items. A missing duration, character count or key latency must remain unknown.

The printable templates in `packets_class_reports.js` come from the same release’s Packets console. The milestone certificate names match the 20-step math pathway here. The class progress page supplies the filtered students, observed history and optional take-home links. The templates have no access to a school hub or mailbox.

## Updating the dependencies

1. Compare the app and standalone versions before changing either. Preserve the Packets import behavior and the offline pages’ required APIs. A future integration can share versions after checking both loading paths.
2. Check the asset lists in `dev-tools/build_packets_site.cjs`, the typing and STEM hosts, and their service workers. Refresh the relevant cache version when its assets change.
3. Use `node dev-tools/mirror_deliverables.cjs` with the changed browser files. Leave this note out of the browser copies.
4. Run `node dev-tools/check_packets_consistency.cjs --check` and `node dev-tools/build_packets_site.cjs --plan`. Check a typing drill, an offline reload, a STEM tool and a saved typing result in the student and teacher pages.
