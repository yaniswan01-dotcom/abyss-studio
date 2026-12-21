// Model specs for the Dilophosaurus video: name: { file, yaw, axis|tall, clip, tint, rough, ... } (see models.js)
const PI = Math.PI;
export const SPEC_ANIMALS = {
  // mschanz Dilophosaurus (CC BY), rigged + animated by tools/rig_dilo.py: Walk, Run, Idle, Bite, Sit, Swim
  dilo: { file: 'dilophosaurus', yaw: PI, axis: 'z', clip: /^Idle$/, bright: 2.2 },
  // rhcreations wolf, fur recoloured coyote tan: Walk, Stalk, Idle, Run
  coyote: { file: 'coyote_rig', yaw: PI / 2, axis: 'x', clip: /walk/i },
  // WildMesh bighorn ram (Old Crook): 55 clips incl. Walk, Trot, Sprint, Stand_Idle_02, attacks
  bighorn: { file: 'bighorn', yaw: 0, axis: 'z', clip: /^Walk$/ },
  bull: { file: 'bull', yaw: -PI / 2, axis: 'x', clip: /Idle/ },
  trout: { file: 'trout', yaw: 0, axis: 'z', clip: /^Casual_Swim$/, hide: /^Object_83/ },
  farmer: { file: 'farmer', yaw: 0, tall: 1, clip: /^Idle$/, hide: /^Object_75/ },
  rat: { file: 'mouse', yaw: 0, axis: 'z', clip: /walk/i },
  gila: { file: 'gila_lowpoly', yaw: 0, axis: 'z' },
};
