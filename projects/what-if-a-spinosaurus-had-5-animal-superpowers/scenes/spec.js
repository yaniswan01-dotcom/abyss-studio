// every 3D model used in this video (see input/models/credits_models.txt)
export const SPEC = {
  // FreddyFoxFreddy (CC BY), rigged by tools/rig_spino.py: Swim, Idle, Lunge
  spino: { file: 'spino', yaw: 0, axis: 'z', clip: /^Swim$/, rough: 0.5, bright: 1.35 },
  canoe: { file: 'dugout', yaw: 0, axis: 'z', rough: 0.85 },           // scan of a real carved canoe; wood added in cast.js
  rubyteen: { file: 'rubyteen', yaw: 0, tall: 1, clip: /take/i },                     // matanalindor; Luana's base
  caiman: { file: 'caiman', yaw: 0, axis: 'z', clip: /^Swim$/ },       // animalanimator; Idle_Bask_Gape, Walk_HighWalk, Swim, Bite_Lunge, Death_Roll; painted in cast.js
  arapaima: { file: 'arapaima', yaw: 0, axis: 'z', bright: 1.5 },      // jriver1, static: swims via swimBend()
  jaguar: { file: 'jaguar', yaw: 0, axis: 'z' },                       // opiats
  eel: { file: 'eel2', yaw: 0, axis: 'z', rough: 0.4 },   // real eel scan, recoloured (tools: scratch prep.py)
  dolphin: { file: 'boto', yaw: 0, axis: 'z', rough: 0.42 },
  frog: { file: 'dfrog', yaw: 0, axis: 'z', rough: 0.3 },
  shrimp: { file: 'shrimp', yaw: 0, axis: 'z', rough: 0.38 },          // real crustacean scan, one claw enlarged
  bcaiman: { file: 'bcaiman', yaw: 0, axis: 'z', bright: 1.2, rough: 0.55 }, // museum scan, static, jaws open: slow and close shots
  roots: { file: 'roots', yaw: 0, tall: 1, bright: 1.5 },
  banana: { file: 'tplants', yaw: 0, tall: 1, hide: /^(?!.*Banana_B091)/ },
  fern: { file: 'tplants', yaw: 0, tall: 1, hide: /^(?!.*Fern_B051_)/ },
  monst: { file: 'tplants', yaw: 0, tall: 1, hide: /^(?!.*Monst)/ },
  dale: { file: 'dale', yaw: 0, tall: 1, clip: /^$/ },                 // human being, "Western Cowboy (Rigged)": Luana's uncle
  paleo: { file: 'paleo', yaw: 0, tall: 1 },                           // miladaslani1991 "V2": the scientist
  voadeira: { file: 'voadeira', yaw: Math.PI, axis: 'z', rough: 0.45 },      // Leo-Angotialuk: aluminium outboard boat, the everyday fast boat of the Amazon
  zodiac: { file: 'zodiac', yaw: Math.PI, axis: 'z' },                       // DenisGLabrecque: soldiers' inflatable
  mosa: { file: 'mosa', yaw: 0, axis: 'z', hide: /Icosphere/ },        // lexazaixa25
  quetz: { file: 'quetz', yaw: 0, axis: 'z', hide: /Icosphere/ },      // seirogan
};
