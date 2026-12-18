// Model specs owned by the people agent: name: { file, yaw, axis|tall, clip, tint, rough, ... } (see models.js). Credits: input/models/credits_people.txt
// rubyteen: matanalindor "Reggie Idle 02" (Ruby at 9 and 14). dale: human being "Western Cowboy (Rigged)", T-pose only.
// paleo: miladaslani1991 "V2". pickup: David_Holiday "F150". stocktrailer: isodet313 "ht". All CC BY 4.0.
// Use the helpers in people.js (ruby, dale, paleo, pickup, stockTrailer): they add the animation, clothes and wear.
export const SPEC_PEOPLE = {
  rubyteen: { file: 'rubyteen', yaw: 0, tall: 1, clip: /take/i },
  dale: { file: 'dale', yaw: 0, tall: 1, clip: /^$/ },
  paleo: { file: 'paleo', yaw: 0, tall: 1 },
  pickup: { file: 'pickup', yaw: Math.PI, axis: 'z' },
  stocktrailer: { file: 'stocktrailer', yaw: 0, axis: 'z' },
};
