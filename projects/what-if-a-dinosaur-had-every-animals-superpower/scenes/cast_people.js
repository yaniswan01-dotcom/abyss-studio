// Cast cards owned by the people agent. Slots: animals a01-a16, people & props p01-p10, hybrid h01-h10 (2 s each, see story/shots.json).
import { castShot } from '/project/scenes/castkit.js';
import { studio } from '/project/scenes/sets.js';
import { ruby, dale, paleo, trailCam, pickup, stockTrailer } from '/project/scenes/people.js';

const card = make => T => { const s = studio(T); s.subject = s.add(make()); s.subject.rotation.y = 0; return s; };
castShot('p01', { build: card(() => ruby(9, { torch: true })), label: 'RUBY HAUGEN, 9', sub: 'finds you · names you Patch', clip: 'idle' });
castShot('p02', { build: card(() => ruby(14)), label: 'RUBY, 14', sub: 'stands up for you', clip: 'idle' });
castShot('p03', { build: card(() => dale()), label: 'UNCLE DALE', sub: "thinks you're a turkey" });
castShot('p04', { build: card(() => paleo()), label: 'THE SCIENTIST', sub: 'measures your skull' });
castShot('p05', { build: T => { const s = studio(T); s.subject = s.add(pickup(5.8)); s.subject.rotation.y = 1.9; return s; }, zoom: 1.45, label: 'THE PICKUP', sub: 'your size check at every age' });
castShot('p06', { build: card(trailCam), label: 'TRAIL CAMERA', sub: 'catches you at 4:52 a.m.', zoom: 1 });
castShot('p07', { build: T => { const s = studio(T); s.subject = s.add(stockTrailer(5)); s.subject.rotation.y = 1.9; return s; }, zoom: 1.45, label: 'THE STOCK TRAILER', sub: 'where Ruby finds you' });
