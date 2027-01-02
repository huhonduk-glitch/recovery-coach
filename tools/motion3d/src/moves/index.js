import floor from './floor.js';
import move from './go.js';
import stand from './stand.js';
export const MOVES = {...floor, ...stand, ...move};
/** 영상으로 뽑을 때: 초당 장수 · 모두 몇 장 · 대표 장면 · 되풀이 횟수(짧은 걸음은 4초쯤 되게 잇는다) */
export const plan = (m) => { const fps = m.loop ? 30 : 20, n = Math.round(m.length * fps); return {fps, n, best: Math.round(((m.best ?? 0) / m.length) * n) % n, repeat: m.loop ? Math.ceil(4 / m.length) : 1}; };
