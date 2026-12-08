// Coordinates are in the garden's 760 × 420 drawing space.
const visitors = [
  { id: 'butterfly', name: '蝶々', weight: 40, duration: 10500,
    art: '<g class="flutter" fill="#e8c88e"><path d="M0 0C-14-16-16-1-6 2C-10 10-2 11 0 3C6 12 11 6 6 2C17-7 8-15 0 0Z"/><path d="M0-3v8"/></g>' },
  { id: 'ladybird', name: 'てんとう虫', weight: 30, duration: 8500,
    art: '<ellipse cx="6" cy="-2" rx="3" ry="3" fill="#6b5a49"/><path d="M-7 0a7 6 0 0 1 14 0Z" fill="#c5826b"/><g fill="#655447" stroke="none"><circle cx="-3" cy="-2" r="1.3"/><circle cy="-4" r="1"/></g>' },
  { id: 'bird', name: '鳥', weight: 25, duration: 9500,
    art: '<path fill="#8e9a88" d="M-11-4Q-4-5 0-1Q6-8 13-6Q4-2 1 2Q-4-2-11-4Z"/>' },
  { id: 'walker', name: '謎のおじさん', weight: 4, duration: 24500, once: true,
    art: '<g class="amble"><path stroke="#7c806f" stroke-width="3" d="M-2-6l-2 6m6-6 2 6"/><path fill="#a5a38d" d="M-5-6q0-11 4-12 6-1 7 12Z"/><circle cy="-20" r="4" fill="#d2b99b"/><path fill="#92927d" d="M-6-22h2l1-4h5l1 4h3Z"/></g>' },
  { id: 'ufo', name: 'UFO', weight: 1, duration: 1600, once: true,
    art: '<path fill="#b5c8bc" d="M-6 0q1-12 10-5l2 5Z"/><ellipse rx="13" ry="3.5" fill="#a8aea3"/><path stroke="#e7dbb6" d="M-6 1h2m4 0h2"/>' }
];

const candidLines = [
  '実はぼく、そんなに植物に詳しくないんだ。',
  'このアプリ、誰が使うと思って作ったんだろうね。',
  'ぼくを育てるために待ってるなら、やめたほうがいいよ。',
  '開発者も相当暇だったんだろうね。'
];

function visitorArt(visitor, age) {
  if (!visitor) return '';
  return '<g aria-hidden="true" pointer-events="none" class="visitor ' + visitor.id +
    '" style="animation-duration:' + visitor.duration + 'ms;animation-delay:-' + age +
    'ms" stroke="#797763" stroke-width="1.3">' + visitor.art + '</g>';
}
