import type { ReactNode } from 'react';

// Illustration palette. Art, not UI: the app's interface colours still come only from the tokens.
const C = {
  sky: '#e6edf6',
  warm: '#f7efdd',
  water: '#c7d6ea',
  deepWater: '#9db5d6',
  lotus: '#4a6fa5',
  ember: '#b5584e',
  emberDark: '#9c463e',
  pollen: '#c99a45',
  sun: '#f3dfae',
  ink: '#1e2733',
  blush: '#eab8b0',
  white: '#ffffff',
  grass: '#cfe0c3',
  grassDeep: '#b5cca4',
  fur: '#8a6a52',
  furLight: '#d9c2a8',
  ginger: '#e9b07a',
  gingerLight: '#f3cd9f',
  gingerDark: '#d8955c',
  duck: '#f2d06b',
  duckDark: '#e2b84a',
  beak: '#e39a4a',
  wood: '#c9a27a',
  woodDark: '#a8825c',
  wall: '#d9e1ea',
  wallLine: '#c3ced9',
  spikes: '#7a5c48',
  face: '#ecd9c0',
  penguin: '#2f3b4c',
  cow: '#fbfaf7',
  cowLine: '#ddd7ce',
  cowSpot: '#4a4542',
  snout: '#f0c4bc',
};

const Eye = ({ x, y }: { x: number; y: number }) => (
  <path d={`M${x - 4} ${y} q4 3.5 8 0`} fill="none" stroke={C.ink} strokeWidth={1.8} strokeLinecap="round" />
);
const Blush = ({ x, y }: { x: number; y: number }) => <ellipse cx={x} cy={y} rx={4.5} ry={3} fill={C.blush} opacity={0.75} />;
const Heart = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <path transform={`translate(${x} ${y}) scale(${s})`} d="M0 6 C-3 2 -10 1 -10 -4 C-10 -9 -3 -10 0 -5 C3 -10 10 -9 10 -4 C10 1 3 2 0 6Z" fill={C.pollen} />
);
const Waves = ({ y, fill, opacity = 1 }: { y: number; fill: string; opacity?: number }) => (
  <path d={`M0 ${y} q20 -8 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 V180 H0Z`} fill={fill} opacity={opacity} />
);

function Otters() {
  const otter = (x: number, dir: 1 | -1) => (
    <g>
      <ellipse cx={x + dir * 32} cy={112} rx={36} ry={13} fill={C.fur} />
      <ellipse cx={x + dir * 30} cy={106} rx={20} ry={7} fill={C.furLight} />
      <circle cx={x} cy={97} r={18} fill={C.fur} />
      <ellipse cx={x + dir * 6} cy={103} rx={10} ry={6.5} fill={C.furLight} />
      <ellipse cx={x + dir * 8} cy={100} rx={2.8} ry={2.1} fill={C.ink} />
      <Eye x={x - dir * 3} y={92} />
      <Blush x={x - dir * 6} y={100} />
    </g>
  );
  return (
    <>
      <rect width={320} height={180} fill={C.sky} />
      <circle cx={268} cy={36} r={16} fill={C.sun} />
      <Waves y={114} fill={C.water} />
      {otter(86, 1)}
      {otter(234, -1)}
      <path d="M150 108 q6 -10 10 -4 M170 108 q-6 -10 -10 -4" fill="none" stroke={C.spikes} strokeWidth={7} strokeLinecap="round" />
      <Heart x={160} y={74} />
      <Waves y={122} fill={C.deepWater} opacity={0.7} />
    </>
  );
}

function Kitten() {
  return (
    <>
      <rect width={320} height={180} fill={C.warm} />
      <rect y={142} width={320} height={38} fill="#efe3c8" />
      <ellipse cx={168} cy={142} rx={84} ry={15} fill={C.water} />
      <ellipse cx={178} cy={124} rx={44} ry={24} fill={C.ginger} />
      <path d="M160 108 q6 12 0 30M180 104 q6 14 0 34M200 108 q6 12 0 28" fill="none" stroke={C.gingerDark} strokeWidth={3} strokeLinecap="round" />
      <path d="M218 132 q26 -2 16 14 q-10 10 -48 8" fill="none" stroke={C.ginger} strokeWidth={10} strokeLinecap="round" />
      <circle cx={134} cy={116} r={25} fill={C.ginger} />
      <ellipse cx={124} cy={140} rx={8} ry={4.5} fill={C.gingerLight} />
      <ellipse cx={146} cy={140} rx={8} ry={4.5} fill={C.gingerLight} />
      <Eye x={124} y={120} />
      <Eye x={144} y={120} />
      <path d="M131 125 l3 3 l3 -3z" fill={C.snout} />
      <path d="M130 130 q2 3 4 0 q2 3 4 0" fill="none" stroke={C.ink} strokeWidth={1.4} strokeLinecap="round" />
      <Blush x={116} y={127} />
      <Blush x={152} y={127} />
      <path d="M100 106 a34 30 0 0 1 68 0z" fill={C.ember} />
      <path d="M134 77 v29" stroke={C.emberDark} strokeWidth={3} />
      <ellipse cx={134} cy={106} rx={44} ry={7} fill={C.emberDark} />
      <circle cx={134} cy={90} r={6.5} fill={C.pollen} />
      <text x={190} y={74} fontSize={16} fill={C.lotus} fontFamily="Georgia, serif" opacity={0.7}>z</text>
      <text x={204} y={60} fontSize={12} fill={C.lotus} fontFamily="Georgia, serif" opacity={0.5}>z</text>
    </>
  );
}

function Duckling({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={0} rx={14} ry={10.5} fill={C.duck} />
      <ellipse cx={3} cy={1} rx={7} ry={5} fill={C.duckDark} />
      <circle cx={-9} cy={-11} r={8.5} fill={C.duck} />
      <path d="M-17 -11 l-7 2 l7 3z" fill={C.beak} />
      <circle cx={-11} cy={-13} r={1.5} fill={C.ink} />
      <Blush x={-7} y={-8} />
    </g>
  );
}

function Ducklings() {
  return (
    <>
      <rect width={320} height={180} fill={C.sky} />
      <circle cx={52} cy={34} r={14} fill={C.sun} />
      <rect y={66} width={200} height={114} fill={C.wall} />
      <path d="M0 92 H200 M0 118 H200 M0 144 H200 M50 66 V92 M130 66 V92 M90 92 V118 M170 92 V118 M40 118 V144 M120 118 V144" stroke={C.wallLine} strokeWidth={2} />
      <rect y={58} width={200} height={10} rx={4} fill={C.grassDeep} />
      <Waves y={150} fill={C.water} />
      <path d="M196 70 L298 150 L286 158 L190 80Z" fill={C.wood} />
      <path d="M214 92 l-10 8 M234 108 l-10 8 M254 124 l-10 8 M274 140 l-10 8" stroke={C.woodDark} strokeWidth={3} strokeLinecap="round" />
      <Duckling x={150} y={46} />
      <Duckling x={236} y={98} s={0.95} />
      <Duckling x={290} y={140} s={0.9} />
      <Waves y={160} fill={C.deepWater} opacity={0.6} />
    </>
  );
}

function Hedgehog() {
  // Spikes: alternate between two radii around the back of an ellipse.
  const spikes = Array.from({ length: 23 }, (_, i) => {
    const a = Math.PI * (1.02 + (i / 22) * 0.96);
    const r = i % 2 ? 1 : 1.22;
    return `${(174 + Math.cos(a) * 44 * r).toFixed(1)} ${(116 + Math.sin(a) * 32 * r).toFixed(1)}`;
  }).join(' L');
  return (
    <>
      <rect width={320} height={180} fill={C.grass} />
      <rect width={320} height={92} fill={C.warm} />
      <ellipse cx={160} cy={136} rx={96} ry={30} fill={C.lotus} />
      <ellipse cx={160} cy={132} rx={88} ry={24} fill={C.water} />
      <path d={`M${spikes} Z`} fill={C.spikes} strokeLinejoin="round" />
      <ellipse cx={132} cy={110} rx={25} ry={19} fill={C.face} />
      <circle cx={108} cy={113} r={5} fill={C.ink} />
      <circle cx={150} cy={93} r={6} fill={C.furLight} />
      <Eye x={128} y={104} />
      <Blush x={137} y={114} />
      <ellipse cx={160} cy={140} rx={84} ry={15} fill={C.deepWater} opacity={0.75} />
      <circle cx={214} cy={110} r={5} fill="none" stroke={C.white} strokeWidth={2} />
      <circle cx={228} cy={98} r={3} fill="none" stroke={C.white} strokeWidth={2} />
      <circle cx={96} cy={106} r={4} fill="none" stroke={C.white} strokeWidth={2} />
      <Heart x={250} y={56} s={0.8} />
    </>
  );
}

function Penguin({ x, jumper, tilt }: { x: number; jumper: string; tilt: number }) {
  return (
    <g transform={`rotate(${tilt} ${x} 146)`}>
      <ellipse cx={x - 9} cy={147} rx={8} ry={3.5} fill={C.beak} />
      <ellipse cx={x + 9} cy={147} rx={8} ry={3.5} fill={C.beak} />
      <ellipse cx={x} cy={110} rx={27} ry={37} fill={C.penguin} />
      <ellipse cx={x} cy={106} rx={18} ry={28} fill={C.white} />
      <path d={`M${x - 26} 112 Q${x} 103 ${x + 26} 112 L${x + 25} 133 Q${x} 146 ${x - 25} 133Z`} fill={jumper} />
      <path d={`M${x - 26} 121 Q${x} 114 ${x + 26} 121 M${x - 25} 129 Q${x} 123 ${x + 25} 129`} fill="none" stroke={C.white} strokeWidth={3} opacity={0.85} />
      <ellipse cx={x - 28} cy={119} rx={6.5} ry={15} fill={jumper} transform={`rotate(18 ${x - 28} 119)`} />
      <ellipse cx={x + 28} cy={119} rx={6.5} ry={15} fill={jumper} transform={`rotate(-18 ${x + 28} 119)`} />
      <Eye x={x - 7} y={92} />
      <Eye x={x + 7} y={92} />
      <path d={`M${x - 4.5} 97 l4.5 5 l4.5 -5z`} fill={C.beak} />
      <Blush x={x - 12} y={99} />
      <Blush x={x + 12} y={99} />
    </g>
  );
}

function Penguins() {
  const flakes = [[30, 30], [80, 58], [262, 28], [292, 70], [214, 44], [46, 96], [276, 108], [120, 24]];
  return (
    <>
      <rect width={320} height={180} fill={C.sky} />
      {flakes.map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r={3} fill={C.white} />)}
      <path d="M0 146 q80 -14 160 -4 t160 -2 V180 H0Z" fill={C.white} />
      <Penguin x={126} jumper={C.lotus} tilt={-6} />
      <Penguin x={196} jumper={C.ember} tilt={6} />
      <Heart x={161} y={58} s={0.8} />
    </>
  );
}

function Cow({ x, tilt, spot }: { x: number; tilt: number; spot: string }) {
  return (
    <g transform={`rotate(${tilt} ${x} 150)`}>
      <ellipse cx={x} cy={162} rx={36} ry={28} fill={C.cow} stroke={C.cowLine} strokeWidth={2} />
      <path d={`M${x - 16} 66 q-6 -10 2 -14 M${x + 16} 66 q6 -10 -2 -14`} fill="none" stroke="#e9dcc0" strokeWidth={6} strokeLinecap="round" />
      <ellipse cx={x - 31} cy={84} rx={13} ry={6.5} fill={C.cow} stroke={C.cowLine} strokeWidth={2} transform={`rotate(-18 ${x - 31} 84)`} />
      <ellipse cx={x + 31} cy={84} rx={13} ry={6.5} fill={C.cow} stroke={C.cowLine} strokeWidth={2} transform={`rotate(18 ${x + 31} 84)`} />
      <ellipse cx={x} cy={100} rx={26} ry={31} fill={C.cow} stroke={C.cowLine} strokeWidth={2} />
      <path d={spot} fill={C.cowSpot} />
      <ellipse cx={x} cy={118} rx={20} ry={13} fill={C.snout} />
      <ellipse cx={x - 7} cy={118} rx={2.5} ry={3.5} fill="#c9958c" />
      <ellipse cx={x + 7} cy={118} rx={2.5} ry={3.5} fill="#c9958c" />
      <Eye x={x - 10} y={96} />
      <Eye x={x + 10} y={96} />
      <Blush x={x - 17} y={104} />
      <Blush x={x + 17} y={104} />
    </g>
  );
}

function Cows() {
  const flowers = [[30, 150], [62, 166], [268, 156], [298, 140], [242, 172], [20, 128]];
  return (
    <>
      <rect width={320} height={180} fill={C.sky} />
      <circle cx={272} cy={38} r={18} fill={C.sun} />
      <path d="M0 120 q90 -30 180 -8 t140 -6 V180 H0Z" fill={C.grass} />
      <path d="M0 146 q110 -18 200 0 t120 -4 V180 H0Z" fill={C.grassDeep} />
      {flowers.map(([x, y], i) => <circle key={`${x}-${y}`} cx={x} cy={y} r={4} fill={i % 2 ? C.white : C.sun} />)}
      <Cow x={114} tilt={7} spot="M92 82 q10 -14 22 -6 q-4 14 -22 6z" />
      <Cow x={206} tilt={-7} spot="M214 74 q16 -4 16 12 q-12 6 -16 -12z" />
      <Heart x={161} y={52} s={0.8} />
    </>
  );
}

const SCENES: Record<string, () => ReactNode> = {
  otters: Otters,
  kitten: Kitten,
  ducklings: Ducklings,
  hedgehog: Hedgehog,
  penguins: Penguins,
  cows: Cows,
};

export function StoryArt({ id, alt, className = 'w-full' }: { id: string; alt: string; className?: string }) {
  const Scene = SCENES[id];
  return (
    <svg viewBox="0 0 320 180" role="img" aria-label={alt} className={`block ${className}`}>
      <Scene />
    </svg>
  );
}
