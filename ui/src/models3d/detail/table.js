import * as THREE from 'three';
import { canvasTexture, seeded, std } from '../kit.js';
import { gold, part, pole } from './common.js';
function breadTexture() {
    return canvasTexture(256, 256, g => {
        const rnd = seeded(11);
        g.fillStyle = '#e3b274';
        g.fillRect(0, 0, 256, 256);
        for (let i = 0; i < 700; i++) {
            const x = rnd() * 256, y = rnd() * 256, r = 2 + rnd() * 14;
            const c = rnd() > 0.5 ? '190,120,55' : '245,213,160';
            const gr = g.createRadialGradient(x, y, 0, x, y, r);
            gr.addColorStop(0, `rgba(${c},.4)`);
            gr.addColorStop(1, `rgba(${c},0)`);
            g.fillStyle = gr;
            g.fillRect(x - r, y - r, r * 2, r * 2);
        }
    });
}
/** One round flat loaf with finger dimples in the top. */
function loaf(b, m, x, y, z, turn) {
    const geo = new THREE.LatheGeometry([[0, 0], [0.2, 0.002], [0.255, 0.018], [0.27, 0.045], [0.255, 0.07], [0.22, 0.086], [0.17, 0.092], [0.13, 0.094], [0.09, 0.095], [0.05, 0.096], [0.001, 0.097]].map(([a, c]) => new THREE.Vector2(a, c)), 56);
    const dimples = [[0, 0]];
    for (let i = 0; i < 6; i++)
        dimples.push([Math.cos(i * 1.047 + turn) * 0.13, Math.sin(i * 1.047 + turn) * 0.13]);
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
        if (p.getY(i) < 0.075)
            continue;
        for (const [dx, dz] of dimples) {
            const d = Math.hypot(p.getX(i) - dx, p.getZ(i) - dz);
            if (d < 0.05)
                p.setY(i, p.getY(i) - 0.022 * (1 - d / 0.05));
        }
    }
    geo.computeVertexNormals();
    b.add(geo, m, [x, y, z], [0, turn, 0]);
}
export function create() {
    const group = new THREE.Group(), m = gold();
    const bread = std(0xd9c3a8, 0.75, 0, { map: breadTexture(), envMapIntensity: 0.6 });
    const TOP = 1.08, W = 2.0, D = 1.02;
    part(group, 'Table overlaid with pure gold, with a raised rim', b => {
        b.box(W, 0.05, D, m, 0, TOP - 0.03, 0);
        for (const s of [-1, 1]) {
            b.box(W + 0.06, 0.07, 0.07, m, 0, TOP + 0.01, s * (D / 2), 0.025);
            b.box(0.07, 0.07, D - 0.06, m, s * (W / 2), TOP + 0.01, 0, 0.025);
            // carved frieze
            b.box(W - 0.06, 0.13, 0.04, m, 0, TOP - 0.11, s * (D / 2 - 0.05));
            b.box(0.04, 0.13, D - 0.1, m, s * (W / 2 - 0.05), TOP - 0.11, 0);
            for (let i = 0; i < 30; i++)
                b.box(0.028, 0.12, 0.028, m, -0.9 + i * 0.062, TOP - 0.11, s * (D / 2 - 0.028), 0.013, [0, 0, -0.45]);
            for (let i = 0; i < 14; i++)
                b.box(0.028, 0.12, 0.028, m, s * (W / 2 - 0.028), TOP - 0.11, -0.4 + i * 0.062, 0.013, [0.45, 0, 0]);
            b.box(W, 0.03, 0.04, m, 0, TOP - 0.19, s * (D / 2 - 0.04));
            b.box(0.04, 0.03, D, m, s * (W / 2 - 0.04), TOP - 0.19, 0);
            b.box(W - 0.14, 0.1, 0.04, m, 0, TOP - 0.25, s * (D / 2 - 0.08));
            b.box(0.04, 0.1, D - 0.14, m, s * (W / 2 - 0.08), TOP - 0.25, 0);
        }
    });
    part(group, 'Four legs', b => {
        for (const x of [-1, 1])
            for (const z of [-1, 1]) {
                const lx = x * (W / 2 - 0.12), lz = z * (D / 2 - 0.12);
                b.box(0.17, 0.3, 0.17, m, lx, TOP - 0.2, lz);
                b.add(new THREE.CylinderGeometry(0.105, 0.082, 0.82, 4, 1), m, [lx, 0.47, lz], [0, Math.PI / 4, 0]);
                for (const y of [0.83, 0.16]) {
                    b.box(0.185, 0.035, 0.185, m, lx, y, lz);
                    b.box(0.165, 0.025, 0.165, m, lx, y - 0.04, lz);
                }
                b.box(0.13, 0.1, 0.13, m, lx, 0.05, lz);
            }
    });
    part(group, 'Carrying poles through golden rings', b => {
        for (const s of [-1, 1]) {
            const z = s * (D / 2 + 0.02);
            pole(b, m, 'x', -1.55, 1.55, 0.76, z, 0.047);
            for (const x of [-0.88, 0.88]) {
                b.torus(0.07, 0.025, m, [x, 0.76, z], [0, Math.PI / 2, 0], 28);
                b.box(0.09, 0.09, 0.08, m, x, 0.76, z - s * 0.08);
            }
        }
    });
    part(group, 'Twelve loaves of the bread of the Presence, in two rows of six', b => {
        const rnd = seeded(5);
        for (const x of [-0.45, 0.45])
            for (let i = 0; i < 6; i++)
                loaf(b, bread, x + (rnd() - 0.5) * 0.025, TOP - 0.005 + i * 0.087, (x < 0 ? 0.04 : -0.08) + (rnd() - 0.5) * 0.025, rnd() * 6);
    });
    part(group, 'Golden cups and pitchers', b => {
        for (const [x, z] of [[-0.84, -0.2], [-0.33, 0.37], [0.06, 0.2], [0.83, -0.22]])
            b.lathe([[0, 0], [0.075, 0], [0.08, 0.018], [0.03, 0.04], [0.025, 0.07], [0.07, 0.09], [0.1, 0.14], [0.105, 0.19], [0.09, 0.19], [0.085, 0.14], [0, 0.11]], m, x, TOP, z, 32);
        for (const [x, z] of [[0.08, -0.25], [0.34, 0.3]])
            b.lathe([[0, 0], [0.07, 0], [0.072, 0.025], [0.045, 0.045], [0.085, 0.1], [0.09, 0.15], [0.07, 0.2], [0.035, 0.25], [0.035, 0.3], [0.06, 0.33], [0.045, 0.335], [0.02, 0.3], [0, 0.28]], m, x, TOP, z, 32);
    });
    return { group, title: 'Table of the Bread of the Presence', note: 'Exodus 25:23–30. Gold-overlaid table with its twelve loaves, vessels and carrying poles.', view: [1.2, 1.05, 1.5] };
}
