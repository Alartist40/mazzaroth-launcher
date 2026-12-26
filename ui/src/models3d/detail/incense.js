import * as THREE from 'three';
import { flame, smoke } from '../effects.js';
import { gold, goldSatin, part, pole } from './common.js';
export function create() {
    const group = new THREE.Group(), m = gold(), inner = goldSatin();
    part(group, 'Altar body of acacia wood overlaid with gold', b => {
        b.box(1.22, 0.09, 1.22, m, 0, 0.045, 0, 0.025);
        b.box(1.13, 0.06, 1.13, m, 0, 0.115, 0);
        b.box(1.05, 0.05, 1.05, m, 0, 0.165, 0);
        b.box(0.9, 1.2, 0.9, inner, 0, 0.78, 0);
        for (let i = 0; i < 4; i++)
            b.at([0, 0, 0], [0, (i * Math.PI) / 2, 0], [1, 1, 1], () => {
                b.box(0.11, 1.2, 0.035, m, -0.405, 0.78, 0.455);
                b.box(0.11, 1.2, 0.035, m, 0.405, 0.78, 0.455);
                b.box(0.72, 0.12, 0.035, m, 0, 0.25, 0.455);
                b.box(0.72, 0.12, 0.035, m, 0, 1.31, 0.455);
                for (const x of [-0.335, 0.335])
                    b.box(0.022, 0.95, 0.022, m, x, 0.78, 0.455);
                for (const y of [0.325, 1.235])
                    b.box(0.69, 0.022, 0.022, m, 0, y, 0.455);
            });
        b.box(1.0, 0.06, 1.0, m, 0, 1.4, 0);
        b.box(0.96, 0.04, 0.96, m, 0, 1.45, 0);
        b.box(1.08, 0.04, 1.08, m, 0, 1.49, 0);
        b.box(1.16, 0.08, 1.16, m, 0, 1.55, 0, 0.025);
    });
    part(group, 'Crown moulding around the top', b => {
        const s = new THREE.Shape();
        s.moveTo(-0.4, 0);
        for (let i = 0; i < 5; i++) {
            const x = -0.4 + i * 0.16;
            s.lineTo(x + 0.012, 0.045);
            s.quadraticCurveTo(x + 0.08, 0.17, x + 0.148, 0.045);
            s.lineTo(x + 0.16, 0.04);
        }
        s.lineTo(0.4, 0);
        s.closePath();
        for (let i = 0; i < 4; i++)
            b.at([0, 0, 0], [0, (i * Math.PI) / 2, 0], [1, 1, 1], () => {
                const g = new THREE.ExtrudeGeometry(s, { depth: 0.035, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 2 });
                b.add(g, m, [0, 1.58, 0.5]);
            });
    });
    part(group, 'Four horns', b => {
        for (const x of [-0.51, 0.51])
            for (const z of [-0.51, 0.51])
                b.horn(x, 1.57, z, 1.15, m);
    });
    part(group, 'Carrying poles through golden rings', b => {
        for (const s of [-1, 1]) {
            pole(b, m, 'x', -1.15, 1.15, 1.17, s * 0.57, 0.052);
            for (const x of [-0.34, 0.34]) {
                b.torus(0.08, 0.028, m, [x, 1.17, s * 0.57], [0, Math.PI / 2, 0], 28);
                b.box(0.09, 0.09, 0.1, m, x, 1.17, s * 0.48);
            }
        }
    });
    const top = part(group, 'Bowl of burning incense', b => {
        b.lathe([[0, 0], [0.12, 0], [0.22, 0.05], [0.3, 0.13], [0.32, 0.2], [0.33, 0.22], [0.3, 0.235], [0.28, 0.21], [0.24, 0.13], [0.13, 0.08], [0, 0.07]], m, 0, 1.59, 0, 48);
    });
    const ember = flame(top, [0, 1.66, 0], 0.07, 0.07, 1);
    const rise = smoke(group, [0, 1.75, 0], 1.25, 0.13);
    return { group, title: 'Golden Altar of Incense', note: 'Exodus 30:1–10. It stands in the Holy Place, directly before the veil.', view: [1, 0.85, 1.35], update: t => { ember(t); rise(t); } };
}
