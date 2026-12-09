import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { blit, flatten, png, readAse } from './ase.mjs';

const ase = readAse(readFileSync('assets/source/room.aseprite'));
const { width: W, height: H, frames, slices } = ase;
const layer = name => {
  if (!ase.layers.some(l => l.name === name)) throw new Error(`room.aseprite has no layer named "${name}".`);
  return flatten(ase, 0, l => l.name === name);
};
const out = (file, w, h, rgba) => writeFileSync(`public/art/${file}`, png(w, h, rgba));
mkdirSync('public/art', { recursive: true });

const shots = frames.map((_, f) => flatten(ase, f));
out('room.png', W, H, shots[0]);
out('room-hi.png', W, H, layer('hover'));

const floor = layer('floor tile');
let top = 0, bottom = H;
while (top < H && !floor[top * W * 4 + 3]) top++;
while (bottom > top && !floor[(bottom - 1) * W * 4 + 3]) bottom--;
const tile = Buffer.alloc(W * (bottom - top) * 4);
blit(floor, W, { x: 0, y: top, w: W, h: bottom - top }, tile, W);
out('floor.png', W, bottom - top, tile);

const wall = Buffer.alloc(top * 4);
blit(shots[0], W, { x: W - 1, y: 0, w: 1, h: top }, wall, 1);
out('wall.png', 1, top, wall);

const hotspots = {}, crops = {}, loops = [];
for (const [name, box] of Object.entries(slices)) {
  if (name.startsWith('actor/') || name.startsWith('stop/') || name.startsWith('state/')) continue;
  if (name.startsWith('crop/')) crops[name.slice(5)] = box;
  else if (name.startsWith('loop/')) {
    const strip = Buffer.alloc(box.w * frames.length * box.h * 4);
    shots.forEach((shot, f) => blit(shot, W, box, strip, box.w * frames.length, box.w * f));
    out(`${name.slice(5)}.png`, box.w * frames.length, box.h, strip);
    loops.push({ name: name.slice(5), ...box });
  } else hotspots[name] = box;
}
for (const need of ['work', 'notes', 'about', 'contact', 'radio', 'cat']) if (!hotspots[need]) throw new Error(`room.aseprite has no slice named "${need}".`);

for (const alt of ase.layers.filter(l => l.name.startsWith('alt/'))) {
  const name = alt.name.slice(4), box = hotspots[name];
  if (!box) throw new Error(`Layer "${alt.name}" needs a slice named "${name}".`);
  const strip = Buffer.alloc(box.w * frames.length * box.h * 4);
  frames.forEach((_, f) => blit(flatten(ase, f, l => l === alt || (l.shown && l.name !== name)), W, box, strip, box.w * frames.length, box.w * f));
  out(`${name}-alt.png`, box.w * frames.length, box.h, strip);
}

const actors = {};
for (const [slice, box] of Object.entries(slices)) {
  if (!slice.startsWith('actor/')) continue;
  const name = slice.slice(6), poses = ase.layers.filter(l => l.name.startsWith(`${slice}/`)), stops = {};
  for (const layer of poses) {
    const strip = Buffer.alloc(box.w * frames.length * box.h * 4);
    frames.forEach((_, f) => blit(flatten(ase, f, l => l === layer), W, box, strip, box.w * frames.length, box.w * f));
    out(`${name}-${layer.name.slice(slice.length + 1)}.png`, box.w * frames.length, box.h, strip);
  }
  for (const [key, at] of Object.entries(slices)) if (key.startsWith(`stop/${name}/`)) stops[key.split('/')[2]] = { x: at.x + at.w / 2, y: at.y + at.h };
  actors[name] = { w: box.w, h: box.h, stops };
}

const states = {};
for (const [slice, box] of Object.entries(slices)) {
  if (!slice.startsWith('state/')) continue;
  for (const layer of ase.layers.filter(l => l.name.startsWith(`${slice}/`))) {
    const cuts = frames.map((_, f) => {
      const cut = Buffer.alloc(box.w * box.h * 4);
      blit(flatten(ase, f, l => l === layer), W, box, cut, box.w);
      return cut;
    });
    const n = cuts.every(cut => cut.equals(cuts[0])) ? 1 : cuts.length, strip = Buffer.alloc(box.w * n * box.h * 4);
    cuts.slice(0, n).forEach((cut, f) => blit(cut, box.w, { x: 0, y: 0, w: box.w, h: box.h }, strip, box.w * n, box.w * f));
    out(`${layer.name.slice(6).replace('/', '-')}.png`, box.w * n, box.h, strip);
  }
  states[slice.slice(6)] = box;
}

const grace = readAse(readFileSync('assets/source/grace.aseprite'));
const og = Buffer.alloc(1200 * 630 * 4);
blit(flatten(grace, 0), grace.width, { x: 0, y: 0, w: grace.width, h: grace.height }, og, 1200, 0, 0, 5);
out('og.png', 1200, 630, og);

const rocky = slices['actor/rocky'];
const icon = Buffer.alloc(192 * 192 * 4);
blit(layer('actor/rocky/wave'), W, rocky, icon, 192, 0, Math.floor((64 - rocky.h) / 2) * 3, 3);
const iconPng = png(192, 192, icon), ico = Buffer.alloc(22);
ico.writeUInt16LE(1, 2);
ico.writeUInt16LE(1, 4);
ico.writeUInt8(192, 6);
ico.writeUInt8(192, 7);
ico.writeUInt16LE(1, 10);
ico.writeUInt16LE(32, 12);
ico.writeUInt32LE(iconPng.length, 14);
ico.writeUInt32LE(22, 18);
writeFileSync('app/icon.png', iconPng);
writeFileSync('app/favicon.ico', Buffer.concat([ico, iconPng]));

writeFileSync('components/room/room.json', JSON.stringify({
  w: W, h: H, frames: frames.length, ms: frames.reduce((sum, f) => sum + f.ms, 0),
  floor: { y: top, h: bottom - top }, wall: '#' + shots[0].subarray((W - 1) * 4, (W - 1) * 4 + 3).toString('hex'), hotspots, loops, states, actors, crops,
}, null, 2) + '\n');

if (process.env.ZOOM) {
  const [x, y, w, h, s] = process.env.ZOOM.split(',').map(Number), zoom = Buffer.alloc(w * s * h * s * 4);
  blit(shots[0], W, { x, y, w, h }, zoom, w * s, 0, 0, s);
  writeFileSync('zoom.png', png(w * s, h * s, zoom));
}
console.log(`exported ${ase.layers.length} layers, ${frames.length} frames: ${Object.keys(hotspots).length} hotspots, ${loops.length} loops`);
