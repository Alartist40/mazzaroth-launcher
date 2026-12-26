import * as THREE from 'three';
import { matte } from '../kit.js';
import { flame, glow } from '../effects.js';
import { extrude, gold, leafShape, part } from './common.js';
export function create() {
    const group = new THREE.Group(), m = gold(), wick = matte(0x3a2a18);
    const CUP = 2.3, RADII = [0.38, 0.72, 1.06];
    const up = new THREE.Vector3(0, 1, 0);
    /** Almond-blossom bud: a ring of petals around the stem, pointing along dir. */
    function bud(b, pos, dir, r) {
        const q = new THREE.Quaternion().setFromUnitVectors(up, dir);
        const e = new THREE.Euler().setFromQuaternion(q);
        b.at([pos.x, pos.y, pos.z], [e.x, e.y, e.z], [1, 1, 1], () => {
            b.torus(r * 0.85, r * 0.24, m, [0, -r * 0.5, 0], [Math.PI / 2, 0, 0], 20);
            for (let i = 0; i < 6; i++)
                b.at([0, 0, 0], [0, (i * Math.PI) / 3, 0], [1, 1, 1], () => {
                    const petal = extrude(leafShape(r * 2.5, r * 1.3), 0.008, 0.008);
                    b.add(petal, m, [r * 0.82, -r * 0.55, 0], [0, Math.PI / 2, Math.PI / 2 - 0.12]);
                });
        });
    }
    const ring = (b, y, r) => b.torus(r, 0.018, m, [0, y, 0], [Math.PI / 2, 0, 0], 28);
    part(group, 'Base of beaten gold', b => {
        b.lathe([[0.001, 0.14], [0.44, 0.14], [0.47, 0.17], [0.47, 0.19], [0.42, 0.21], [0.42, 0.31], [0.45, 0.33], [0.41, 0.35], [0.001, 0.35]], m, 0, 0, 0, 8);
        for (let i = 0; i < 8; i++)
            b.at([0, 0, 0], [0, ((i + 0.5) * Math.PI) / 4, 0], [1, 1, 1], () => {
                for (const x of [-0.075, 0.075])
                    for (const s of [-1, 1])
                        b.box(0.014, 0.12, 0.014, m, x, 0.26, 0.392, 0, [0, 0, s * 0.75]);
            });
        for (let i = 0; i < 4; i++)
            b.at([0, 0, 0], [0, (i * Math.PI) / 2, 0], [1, 1, 1], () => {
                b.tube([[0, 0.24, 0.3], [0, 0.23, 0.47], [0, 0.11, 0.55], [0, 0.055, 0.66]], 0.07, m, 20, 12);
                b.ball(0.07, m, 0, 0.06, 0.68, [1.25, 0.85, 1]);
                for (const x of [-0.06, 0.06])
                    b.ball(0.035, m, x, 0.036, 0.71);
            });
        b.lathe([[0.001, 0.35], [0.3, 0.35], [0.27, 0.39], [0.17, 0.45], [0.13, 0.53], [0.001, 0.53]], m, 0, 0, 0, 32);
        for (let i = 0; i < 10; i++)
            b.at([0, 0, 0], [0, (i * Math.PI) / 5, 0], [1, 1, 1], () => b.tube([[0, 0.37, 0.29], [0, 0.44, 0.19], [0, 0.53, 0.13]], 0.022, m, 10, 8));
    });
    part(group, 'Central shaft', b => {
        b.cyl(0.062, 0.075, CUP - 0.55, m, 0, 0.5 + (CUP - 0.55) / 2, 0, 24);
        b.ball(0.15, m, 0, 0.82, 0, [1, 1.08, 1], 28);
        [1.2, 1.5, 1.78].forEach(y => { b.ball(0.125, m, 0, y, 0, [1, 1, 1], 24); ring(b, y + 0.14, 0.075); ring(b, y - 0.14, 0.075); });
        for (const y of [0.56, 0.65, 0.99, 2.0])
            ring(b, y, 0.082);
    });
    part(group, 'Six branches with almond-blossom buds', b => {
        // largest radius leaves the lowest knob
        RADII.forEach((r, i) => {
            const y0 = [1.78, 1.5, 1.2][i], rise = CUP - 0.3 - y0;
            for (const s of [-1, 1]) {
                const at = (t) => {
                    const a = (t * Math.PI) / 2;
                    return new THREE.Vector3(s * r * Math.sin(a), y0 + rise * (1 - Math.cos(a)), 0);
                };
                const pts = Array.from({ length: 14 }, (_, k) => at(k / 13).toArray());
                b.tube([...pts, [s * r, CUP - 0.12, 0]], 0.05, m, 48, 14);
                const along = (t) => at(t + 0.01).sub(at(t - 0.01)).normalize();
                bud(b, at(0.36), along(0.36), 0.055);
                if (i > 0)
                    bud(b, at(0.66), along(0.66), 0.055);
                for (const t of i === 2 ? [0.14, 0.84] : [0.14]) {
                    const e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), along(t)));
                    b.torus(0.062, 0.022, m, at(t).toArray(), [e.x, e.y, e.z], 24);
                }
            }
        });
    });
    const xs = [-1.06, -0.72, -0.38, 0, 0.38, 0.72, 1.06];
    part(group, 'Seven lamps', b => {
        for (const x of xs) {
            bud(b, new THREE.Vector3(x, CUP - 0.19, 0), up, 0.062);
            b.at([x, 0, 0], [0, 0, 0], [1, 1, 1], () => {
                ring(b, CUP - 0.27, 0.058);
                ring(b, CUP - 0.09, 0.075);
                b.lathe([[0.001, CUP - 0.12], [0.06, CUP - 0.1], [0.1, CUP - 0.04], [0.105, CUP + 0.06], [0.13, CUP + 0.085], [0.12, CUP + 0.105], [0.09, CUP + 0.09], [0.001, CUP + 0.07]], m, 0, 0, 0, 36);
                b.cyl(0.008, 0.01, 0.06, wick, 0, CUP + 0.1, 0, 8);
            });
        }
    });
    const ticks = xs.map(x => flame(group, [x, CUP + 0.11, 0], 0.2, 0.052, 1));
    xs.forEach(x => glow(group, 0xffb040, 0.34, [x, CUP + 0.2, 0], 0.45));
    return { group, title: 'Golden Lampstand (Menorah)', note: 'Exodus 25:31–40. One piece of hammered gold: a shaft, six branches and seven lamps.', view: [0.15, 0.25, 2], update: t => ticks.forEach(f => f(t)) };
}
