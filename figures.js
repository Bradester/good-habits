// Stick figures that show each move. Units are roughly centimetres divided by two; the floor is y = 0 and y points up.
// A pose gives the hip, the torso angle, and where the hands and feet are. Elbows and knees are worked out,
// so a planted hand or foot stays exactly where it is.
// Side views face right and index 0 is the near side, which is the person's right. flip turns the figure round,
// so the near side becomes the left. Front views work like a mirror.
const TORSO = 30, ARM = 15, LEG = 21;
const rad = a => a * Math.PI / 180;
const p = (hip, torso, hands, feet, more = {}) => ({ hip, torso, hands, feet, ...more });
const swapSides = q => ({ ...q, hands: [q.hands[1], q.hands[0]], feet: [q.feet[1], q.feet[0]],
  ...(Array.isArray(q.toes) && { toes: [q.toes[1], q.toes[0]] }), ...(q.knee && Array.isArray(q.knee[0]) && { knee: [q.knee[1], q.knee[0]] }), ...(q.elbow && Array.isArray(q.elbow[0]) && { elbow: [q.elbow[1], q.elbow[0]] }) });
const mirror = q => { const m = ([x, y]) => [-x, y]; return { ...swapSides(q), hip: m(q.hip), torso: 180 - q.torso, hands: [m(q.hands[1]), m(q.hands[0])], feet: [m(q.feet[1]), m(q.feet[0])] }; };

// Shared starting points
const DOWN = [[3, 44], [-3, 44]], STAND = p([0, 44], 90, DOWN, [[2, 2], [-2, 2]]);
const PLANK = p([2.7, 20.4], 22, [[30, 2], [32, 2]], [[-37, 5], [-36, 5]], { toes: -75, knee: [0, -1], elbow: [-1, .6] });
const FOURS = p([-10, 23], 15, [[19, 1], [21, 1]], [[-30, 2], [-28, 2]], { knee: [1, -1], toes: 180 });
const BACK = p([0, 5], 180, [[0, 3], [0, 4]], [[20, 2], [22, 2]], { knee: [0, 1], elbow: [0, -1] });
const PRONE = p([0, 6], 0, [[59, 6], [59, 7]], [[-42, 5], [-42, 6]], { toes: 180, knee: [0, 1], elbow: [0, 1] });
const SQUAT = p([-13, 22], 58, [[31, 52], [31, 50]], [[4, 2], [0, 2]]);
const PIKE_FEET = [[-26, 5], [-24, 5]];
const hold = (pose, lift = 1) => [[pose, 1.6], [{ ...pose, hip: [pose.hip[0], pose.hip[1] + lift] }, 1.6]];
const sideLunge = p([-6, 27], 88, [[2, 8 + 23], [-10, 31]], [[12, 2], [-28, 5]], { toes: [0, -60], knee: [[1, .3], [.5, -1]] });
const twistDown = p([-6, 22], 20, [[31, 3], [25, 3]], [[24, 2], [-45, 5]], { toes: [0, -60], knee: [[0, 1], [0, -1]], elbow: [-1, 0] });
const kneel = x => p([x, 24], 92, [[10, 32], [11, 31]], [[-28, 3], [18, 2]], { toes: [180, 0], knee: [[.5, -1], [1, .5]], elbow: [-1, -1] });
const SIDE = p([3, 11.5], 10, [[32.5, 46], [44, 2]], [[-39, 4], [-39, 4]], { toes: -40, knee: [0, 1], elbow: [[1, 0], [-1, -1]] });
const BALANCE = p([0, 43.5], 90, [[36, 64], [-36, 64]], [[9, 22], [-4, 2]], { knee: [[1, 0], [-1, 0]], elbow: [0, 1] });
const ARMS_OUT = { front: true, elbow: [[1, 0], [-1, 0]], knee: [[1, 0], [-1, 0]] };
const overhead = [[14, 101], [-14, 101]];

// Each frame is [pose, seconds to reach the next one]. The last frame leads back to the first.
export const FIGURES = {
  'Pushups': { frames: [[PLANK, .9], [{ ...PLANK, hip: [5.5, 9.5], torso: 5 }, .9]] },
  'Stretch': { frames: [[{ ...STAND, hands: [[6, 103], [2, 103]], elbow: [1, 0] }, 2.5], [p([-5, 42], -62, [[12, 3], [9, 3]], [[2, 2], [-2, 2]], { head: -80 }), 2.5]], swing: true },
  'Squat': { frames: [[{ ...STAND, hands: [[28, 62], [28, 60]], elbow: [0, -1] }, 1.2], [{ ...SQUAT, elbow: [0, -1] }, 1.2]] },
  'Reverse lunge': { frames: [[{ ...STAND, feet: [[12, 2], [9, 2]], hip: [9, 43.5], hands: [[12, 44], [6, 44]] }, 1], [sideLunge, 1], [{ ...STAND, feet: [[12, 2], [9, 2]], hip: [9, 43.5], hands: [[12, 44], [6, 44]] }, 1], [swapSides(sideLunge), 1]] },
  'Glute bridge': { frames: [[BACK, 1.1], [{ ...BACK, hip: [-5.3, 22], torso: 214.5, head: 180 }, 1.3]], },
  'Calf raise': { frames: [[STAND, 1], [{ ...STAND, hip: [1, 49], hands: [[4, 49.5], [-2, 49.5]], feet: [[3, 7.5], [-1, 7.5]], toes: -50 }, 1.3]] },
  'Wall sit': { wall: -17, frames: hold(p([-10, 23], 90, [[9, 27], [8, 27]], [[11, 2], [9, 2]], { elbow: [-1, -1] }), .4) },
  'Plank': { frames: hold(p([0, 12], 8, [[45, 2], [45, 3]], [[-41.5, 5], [-40, 5]], { toes: -75, knee: [0, -1], elbow: [-1, -1] })) },
  'Dead bug': { frames: (() => {
    const start = p([0, 5], 180, [[-30, 35], [-28, 35]], [[21, 26], [22, 25]], { knee: [-1, 1], elbow: [1, 0] });
    const reach = { ...start, hands: [[-30, 35], [-58, 13]], feet: [[41, 10], [22, 25]] };
    return [[start, 1], [reach, 1], [start, 1], [swapSides(reach), 1]]; })(), swing: true },
  'Side plank left': { flip: true, frames: hold(SIDE, .8) },
  'Side plank right': { frames: hold(SIDE, .8) },
  'Bicycle crunch': { frames: (() => {
    const a = p([0, 5], 150, [[-36, 27], [-34, 28]], [[11, 21], [41, 13]], { knee: [-1, 1], elbow: [1, .6], head: 140 });
    return [[a, .9], [swapSides(a), .9]]; })() },
  'Leg lower': { swingFeet: true, frames: [[{ ...BACK, feet: [[3, 46.5], [4, 46]], toes: 90, knee: [1, 0] }, 1.8], [{ ...BACK, feet: [[40.5, 15], [40, 16]], toes: 20, knee: [1, 1] }, 1.3]] },
  'Jumping jack': { swing: true, frames: [[p([0, 44], 90, [[10, 44], [-10, 44]], [[5, 2], [-5, 2]], ARMS_OUT), .45], [p([0, 39], 90, overhead, [[20, 2], [-20, 2]], ARMS_OUT), .45]] },
  'Mountain climber': { frames: (() => { const a = { ...PLANK, feet: [[8, 8], [-34, 5]], knee: [1, -.3] }; return [[a, .45], [swapSides(a), .45]]; })() },
  'Skater': { frames: (() => {
    const a = p([14, 35], 100, [[2, 42], [-12, 48]], [[22, 2], [-4, 9]], ARMS_OUT), air = p([0, 45], 90, [[24, 52], [-24, 52]], [[12, 9], [-12, 9]], ARMS_OUT);
    return [[a, .45], [air, .45], [mirror(a), .45], [air, .45]]; })() },
  'High knees': { frames: (() => { const a = p([0, 44], 88, [[-10, 53], [20, 66]], [[14, 25], [-2, 2]], { knee: [1, .6] }); return [[a, .32], [swapSides(a), .32]]; })() },
  'Squat to reach': { swing: true, frames: [[{ ...SQUAT, elbow: [0, -1] }, 1.1], [{ ...STAND, hands: [[6, 103], [2, 103]], elbow: [0, -1] }, 1.1]] },
  'Superman': { frames: [[PRONE, 1.1], [{ ...PRONE, torso: 15, hands: [[56, 25], [56, 26]], feet: [[-40, 16], [-40, 17]] }, 1.3]] },
  'Bird dog': { frames: (() => { const a = { ...FOURS, hands: [[48, 35], [21, 1]], feet: [[-30, 2], [-51, 27]], toes: 180, knee: [[1, -1], [0, -1]], elbow: [0, -1] }; const rest = { ...FOURS, elbow: [0, -1] }; return [[rest, .9], [a, 1.2], [rest, .9], [swapSides(a), 1.2]]; })() },
  'Reverse snow angel': { above: true, swing: true, frames: [[p([0, 44], 90, [[12, 44.5], [-12, 44.5]], [[6, 2], [-6, 2]], ARMS_OUT), 1.6], [p([0, 44], 90, overhead, [[6, 2], [-6, 2]], ARMS_OUT), 1.6]] },
  'Prone Y raise': { frames: [[{ ...PRONE, torso: 3, hands: [[58, 4], [57, 4]] }, 1], [{ ...PRONE, torso: 9, hands: [[56, 25], [55, 26]] }, 1.3]] },
  'Inchworm': { swing: true, frames: (() => {
    const feet = [[-26, 2], [-28, 2]], stand = p([-26, 43.5], 90, [[-23, 44], [-29, 44]], feet), fold = p([-31, 42], -64, [[-11, 2], [-9, 2]], feet, { head: -75 }),
      mid = p([-17, 41], -34, [[24, 3], [19, 3]], [[-27, 4], [-28, 4]], { toes: -40 }), out = p([12, 21], 22, [[40, 2], [41, 2]], [[-27, 5], [-26, 5]], { toes: -75, knee: [0, -1] });
    return [[stand, 1], [fold, .8], [mid, .8], [out, .8], [mid, .8], [fold, 1]]; })() },
  'Step-back burpee': { frames: (() => {
    const stand = p([8, 43.5], 90, [[11, 44], [5, 44]], [[10, 2], [6, 2]]), crouch = p([-3, 22], 12, [[34, 2], [32, 2]], [[8, 5], [5, 5]], { toes: -60, elbow: [-1, .6] }),
      plank = { ...PLANK, hip: [5.7, 20.4], hands: [[34, 2], [32, 2]], feet: [[-33, 5], [-32, 5]], knee: [1, -.2] };
    return [[stand, .9], [crouch, .7], [plank, .9], [crouch, .7]]; })() },
  'Shoulder tap': { frames: (() => { const a = { ...PLANK, hands: [[33, 27], [32, 2]], elbow: [[1, -1], [-1, .6]] }; const rest = { ...PLANK, elbow: [-1, .6] }; return [[rest, .6], [a, .6], [rest, .6], [swapSides(a), .6]]; })() },
  'Pike hold': { frames: hold(p([-8, 42], -46, [[34, 2], [32, 2]], PIKE_FEET, { toes: -40, head: -75, knee: [1, 0] }), .8) },
  'Bear crawl hold': { frames: hold({ ...FOURS, hip: [-10, 26], torso: 9, feet: [[-30, 6], [-28, 6]], toes: -60 }, .8) },
  'Single-leg balance left': { front: true, frames: [[{ ...BALANCE, front: true }, 1.6], [{ ...BALANCE, front: true, torso: 88, hands: [[36, 67], [-36, 62]] }, 1.6]] },
  'Single-leg balance right': { front: true, frames: [[mirror({ ...BALANCE, front: true }), 1.6], [mirror({ ...BALANCE, front: true, torso: 88, hands: [[36, 67], [-36, 62]] }), 1.6]].map(([q, s]) => [{ ...q, knee: [[1, 0], [-1, 0]], elbow: [0, 1] }, s]) },
  'Crab walk': { frames: (() => { const a = p([-2, 18], 150, [[-38, 3], [-30, 3]], [[20, 2], [28, 2]], { knee: [0, 1], elbow: [-1, 0], head: 120 }); return [[a, .7], [{ ...swapSides(a), hip: [0, 18] }, .7]]; })() },
  'Cat-cow': { frames: [[{ ...FOURS, arch: 10, head: -50, elbow: [0, -1] }, 1.8], [{ ...FOURS, arch: -7, head: 55, elbow: [0, -1] }, 1.8]] },
  'Hip flexor stretch left': { flip: true, frames: [[kneel(-6), 2], [{ ...kneel(3), hip: [3, 21.5] }, 2]] },
  'Hip flexor stretch right': { frames: [[kneel(-6), 2], [{ ...kneel(3), hip: [3, 21.5] }, 2]] },
  'Deep squat hold': { frames: hold(p([-9, 13], 66, [[17, 33], [16, 32]], [[4, 2], [0, 2]], { elbow: [0, -1], knee: [1, 1] }), .8) },
  'Lunge with twist left': { flip: true, swing: true, frames: [[twistDown, 1.8], [{ ...twistDown, hands: [[22, 62], [25, 3]], head: 50 }, 1.8]] },
  'Lunge with twist right': { swing: true, frames: [[twistDown, 1.8], [{ ...twistDown, hands: [[22, 62], [25, 3]], head: 50 }, 1.8]] },
  "Child's pose": { frames: hold(p([-20, 12], -7, [[39, 2], [38, 2]], [[-22, 3], [-21, 3]], { toes: 180, knee: [1, -.2], head: -25, arch: 4, elbow: [0, 1] }), .6) },
};

// Joint between two equal bones, on the side the hint points to. Also says how far out of reach the end was.
// bend, when given, is the side from -1 to 1. Passing through 0 looks like the limb turning past the viewer.
function joint([ax, ay], [bx, by], bone, [hx, hy], bend) {
  const dx = bx - ax, dy = by - ay, d = Math.hypot(dx, dy) || .001, half = Math.min(d / 2, bone), out = Math.sqrt(bone * bone - half * half);
  const end = d > 2 * bone ? [ax + dx / d * 2 * bone, ay + dy / d * 2 * bone] : [bx, by];
  const nx = -dy / d, ny = dx / d, side = bend ?? (nx * hx + ny * hy < 0 ? -1 : 1);
  return { mid: [(ax + end[0]) / 2 + nx * out * side, (ay + end[1]) / 2 + ny * out * side], end, side, straight: out < 2, missed: Math.max(0, d - 2 * bone) };
}
const each = (v, i) => Array.isArray(v?.[0]) ? v[i] : v;

// Turns a pose into points to draw.
export function solve(q) {
  const go = ([x, y], a, n) => [x + Math.cos(rad(a)) * n, y + Math.sin(rad(a)) * n];
  const neck = go(q.hip, q.torso, TORSO), head = go(neck, q.head ?? q.torso, 10), wide = q.front ? 1 : 0;
  const limb = (i, from, to, bone, hint, bend) => { const j = joint(from, to, bone, each(hint, i), bend?.[i]); return { from, ...j }; };
  const side = i => (i ? -1 : 1) * wide;
  const arms = [0, 1].map(i => limb(i, [neck[0] + side(i) * 7, neck[1]], q.hands[i], ARM, q.elbow || [-1, -.3], q.armBend));
  const legs = [0, 1].map(i => limb(i, [q.hip[0] + side(i) * 4, q.hip[1]], q.feet[i], LEG, q.knee || [1, .3], q.legBend));
  const toes = legs.map((l, i) => go(l.end, q.front ? (i ? 200 : -20) : Array.isArray(q.toes) ? q.toes[i] : q.toes ?? 0, 6));
  const mid = go([(q.hip[0] + neck[0]) / 2, (q.hip[1] + neck[1]) / 2], q.torso + 90, (q.arch || 0) * 2);
  return { hip: q.hip, neck, head, arms, legs, toes, mid, wide };
}

const mix = (a, b, t) => a + (b - a) * t;
const mixPoint = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t)];
const turn = (a, b, t) => a + ((((b - a) % 360) + 540) % 360 - 180) * t;
// swing moves the hands in an arc around the shoulder instead of a straight line.
function swingPoint(a, b, sa, sb, s, t) {
  const pa = [a[0] - sa[0], a[1] - sa[1]], pb = [b[0] - sb[0], b[1] - sb[1]];
  const deg = Math.atan2(pa[1], pa[0]) * 180 / Math.PI, to = Math.atan2(pb[1], pb[0]) * 180 / Math.PI;
  const r = mix(Math.hypot(...pa), Math.hypot(...pb), t), g = rad(turn(deg, to, t));
  return [s[0] + Math.cos(g) * r, s[1] + Math.sin(g) * r];
}
export function poseAt(name, seconds) {
  const f = FIGURES[name], total = f.frames.reduce((a, [, s]) => a + s, 0);
  let t = seconds % total, i = 0;
  while (t > f.frames[i][1] && i < f.frames.length - 1) { t -= f.frames[i][1]; i++; }
  const [a, s] = f.frames[i], [b] = f.frames[(i + 1) % f.frames.length];
  const k = Math.min(1, t / s), e = k < .5 ? 2 * k * k : 1 - 2 * (1 - k) * (1 - k);
  const near = k < .5 ? a : b, sa = solve(a), sb = solve(b);
  const hip = mixPoint(a.hip, b.hip, e), torso = turn(a.torso, b.torso, e), now = solve({ ...near, hip, torso });
  const toe = (q, n) => Array.isArray(q.toes) ? q.toes[n] : q.toes ?? 0;
  // A straight limb has no side of its own, so it takes the side of the pose it is moving to or from.
  const bend = key => [0, 1].map(n => { const u = sa[key][n], v = sb[key][n]; return mix(u.straight ? v.side : u.side, v.straight ? u.side : v.side, e); });
  return { ...near, hip, torso,
    head: turn(a.head ?? a.torso, b.head ?? b.torso, e), arch: mix(a.arch || 0, b.arch || 0, e),
    hands: [0, 1].map(n => f.swing ? swingPoint(a.hands[n], b.hands[n], sa.arms[n].from, sb.arms[n].from, now.arms[n].from, e) : mixPoint(a.hands[n], b.hands[n], e)),
    feet: [0, 1].map(n => f.swingFeet ? swingPoint(a.feet[n], b.feet[n], sa.legs[n].from, sb.legs[n].from, now.legs[n].from, e) : mixPoint(a.feet[n], b.feet[n], e)), toes: [0, 1].map(n => turn(toe(a, n), toe(b, n), e)),
    armBend: bend('arms'), legBend: bend('legs') };
}

const at = ([x, y]) => `${x.toFixed(1)} ${(-y).toFixed(1)}`;
// Floor moves get a shallower frame, so the figure can be drawn larger.
export function view(name) {
  const top = Math.max(...FIGURES[name].frames.map(([q]) => { const s = solve(q); return Math.max(s.head[1] + 7, ...s.arms.map(a => a.end[1]), ...s.legs.map(l => l.end[1])); }));
  const h = FIGURES[name].above ? 110 : FIGURES[name].wall ? 92 : Math.max(50, Math.min(108, top + 5));
  return `-68 ${-h.toFixed(0)} 136 ${(h + 6).toFixed(0)}`;
}
// The drawing as SVG markup: far limbs first and dimmer, near limbs on top.
export function draw(name, seconds, still = false) {
  const f = FIGURES[name];
  if (still) { // jump between the key positions
    const n = Math.floor(seconds / 2) % f.frames.length;
    seconds = f.frames.slice(0, n).reduce((a, [, s]) => a + s, 0);
  }
  const s = solve(poseAt(name, seconds));
  const leg = i => `M${at(s.legs[i].from)}L${at(s.legs[i].mid)}L${at(s.legs[i].end)}L${at(s.toes[i])}`, arm = i => `M${at(s.arms[i].from)}L${at(s.arms[i].mid)}L${at(s.arms[i].end)}`;
  const body = s.wide ? `M${at(s.legs[0].from)}L${at(s.arms[0].from)}L${at(s.arms[1].from)}L${at(s.legs[1].from)}Z` : `M${at(s.hip)}Q${at(s.mid)} ${at(s.neck)}`;
  const back = s.wide ? '' : `<path class="far" d="${arm(1)}${leg(1)}"/>`, front = s.wide ? `${arm(1)}${leg(1)}` : '';
  const ground = f.above ? '<rect class="mat" x="-34" y="-108" width="68" height="112" rx="5"/>' : `<path class="floor" d="M-66 2.5H66"/>${f.wall ? `<path class="floor" d="M${f.wall} 2.5V-100"/>` : ''}`;
  return `<g${f.flip ? ' transform="scale(-1 1)"' : ''}>${ground}${back}<path class="body" d="${body}"/><circle class="head" cx="${s.head[0].toFixed(1)}" cy="${(-s.head[1]).toFixed(1)}" r="6.5"/><path class="near" d="${arm(0)}${leg(0)}${front}"/></g>${f.above ? '<text x="40" y="-98">From</text><text x="40" y="-90">above</text>' : ''}`;
}
