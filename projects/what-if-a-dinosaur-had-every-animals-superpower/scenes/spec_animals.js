// Model specs owned by the animals agent: name: { file, yaw, axis|tall, clip, tint, rough, ... } (see models.js)
const PI = Math.PI;
export const SPEC_ANIMALS = {
  // opiats jaguar (walk + 2 idle files merged), coat repainted tawny: clips Walk, Idle, Idle2
  cougar: { file: 'cougar_rig', yaw: 0, axis: 'z', clip: /walk/i },
  // rhcreations wolf (Walk/Stalk/Idle/Run from the Therizinosaurus project), fur recoloured coyote tan
  coyote: { file: 'coyote_rig', yaw: PI / 2, axis: 'x', clip: /walk/i },
  coyote_sf: { file: 'coyote_sf', yaw: -PI / 2, axis: 'z', clip: /Walking/, posed: true, tint: '#a8855c' }, /* user's Sketchfab coyote (11 clips) */
  labrador: { file: 'labrador', yaw: 0, axis: 'z', clip: /Animation/ }, /* user's Sketchfab Labrador (one 13 s clip) */
  // static models below: animate them with scenes/animal_motion.js (bison's one clip ArmatureAction is a near-still idle, so its default is none)
  bison: { file: 'bison', yaw: PI / 2, axis: 'x', clip: /^no clip$/ },
  pronghorn: { file: 'pronghorn', yaw: 0, axis: 'z' },
  // same wolf rig, fur recoloured red kelpie (ranch dog): Walk, Stalk, Idle, Run
  ranchdog: { file: 'ranchdog_rig', yaw: PI / 2, axis: 'x', clip: /walk/i },
  calf: { file: 'calf', yaw: 0, axis: 'z', clip: /idle_01/i },
  rabbit: { file: 'rabbit', yaw: 0, axis: 'z' },
  cuttlefish: { file: 'cuttlefish', yaw: -PI / 2, axis: 'x' },
  rattlesnake: { file: 'rattlesnake', yaw: -PI / 2, axis: 'x', tint: '#cdb894' },
  axolotl: { file: 'axolotl', yaw: PI / 2, axis: 'x' },
  // Artise1 rat-mouse (hooded white lab mouse look): Armature|Idle, Armature|Walk, Armature|Attack, Armature|Hit
  mouse: { file: 'mouse', yaw: 0, axis: 'z', clip: /walk/i },
  frog: { file: 'frog', yaw: PI, axis: 'z', tint: '#9ad866' },
};
