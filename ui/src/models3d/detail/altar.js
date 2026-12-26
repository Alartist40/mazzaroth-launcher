import * as THREE from 'three';
import { seeded, std } from '../kit.js';
import { flame, glow } from '../effects.js';
import { bronze, part, pole } from './common.js';
export function create() {
    const group = new THREE.Group(), m = bronze(), dark = std(0x9a623c, 0.5, 0.75);
    const W = 2, H = 1.1, E = W / 2;
    part(group, 'Hollow altar of acacia wood overlaid with bronze', b => {
        for (let i = 0; i < 4; i++)
            b.at([0, 0, 0], [0, (i * Math.PI) / 2, 0], [1, 1, 1], () => {
                b.box(W - 0.12, H - 0.1, 0.08, dark, 0, H / 2, E - 0.09);
                b.box(W - 0.2, 0.09, 0.07, m, 0, 0.3, E - 0.04);
                b.box(W - 0.2, 0.07, 0.07, m, 0, H - 0.17, E - 0.04);
                b.box(W, 0.11, 0.1, m, 0, 0.1, E - 0.02, 0.02);
                b.box(W, 0.13, 0.2, m, 0, H - 0.05, E - 0.07, 0.025);
                b.box(0.17, H - 0.1, 0.17, m, E - 0.08, H / 2 - 0.01, E - 0.08);
                b.box(0.24, 0.16, 0.24, m, E - 0.07, 0.08, E - 0.07, 0.025);
            });
    });
    part(group, 'Four horns, one on each corner', b => {
        for (const x of [-0.91, 0.91])
            for (const z of [-0.91, 0.91])
                b.horn(x, H, z, 1.3, m);
    });
    part(group, 'Bronze grating', b => {
        for (let i = 0; i <= 10; i++) {
            const p = -0.82 + i * 0.164;
            b.box(1.68, 0.05, 0.032, m, 0, H - 0.1, p, 0.008);
            b.box(0.032, 0.052, 1.68, m, p, H - 0.1, 0, 0.008);
        }
    });
    const coal = std(0x39302c, 0.9), ember = std(0x5c2410, 0.8, 0, { emissive: 0xff5a0a, emissiveIntensity: 0.85 });
    part(group, 'Burning coals', b => {
        const rnd = seeded(21);
        b.box(1.7, 0.05, 1.7, coal, 0, H - 0.34, 0);
        for (let i = 0; i < 150; i++) {
            const x = (rnd() - 0.5) * 1.55, z = (rnd() - 0.5) * 1.55, hot = rnd() > 0.35 + Math.hypot(x, z) * 0.55;
            b.add(new THREE.DodecahedronGeometry(0.06 + rnd() * 0.05), hot ? ember : coal, [x, H - 0.27 + rnd() * 0.07, z], [rnd() * 3, rnd() * 3, 0], [1, 0.7, 1]);
        }
    });
    part(group, 'Carrying poles through bronze rings', b => {
        for (const s of [-1, 1]) {
            pole(b, m, 'x', -1.6, 1.6, 0.68, s * (E + 0.12), 0.058);
            for (const x of [-0.82, 0.82]) {
                b.torus(0.095, 0.033, m, [x, 0.68, s * (E + 0.12)], [0, Math.PI / 2, 0], 28);
                b.box(0.11, 0.11, 0.14, m, x, 0.68, s * (E + 0.02));
            }
        }
    });
    part(group, 'Ramp up to the altar', b => {
        const side = new THREE.Shape();
        side.moveTo(0, 0);
        side.lineTo(1.0, 0);
        side.lineTo(1.0, 0.05);
        side.lineTo(0, 0.62);
        side.closePath();
        const wedge = new THREE.ExtrudeGeometry(side, { depth: 0.72, bevelEnabled: true, bevelSize: 0.01, bevelThickness: 0.01, bevelSegments: 2 });
        b.add(wedge, m, [0.36, 0.01, E], [0, -Math.PI / 2, 0]);
        for (const x of [-0.34, 0.34])
            b.rod([x, 0.66, E], [x, 0.08, E + 1.0], 0.028, m, 10);
    });
    const top = new THREE.Group();
    top.userData.label = 'The fire, never to go out (Leviticus 6:13)';
    group.add(top);
    const burn = flame(top, [0, H - 0.14, 0], 0.95, 0.27);
    glow(group, 0xff9a30, 1.7, [0, H + 0.25, 0], 0.4);
    const light = new THREE.PointLight(0xff7a18, 2.2, 3, 1.5);
    light.position.set(0, H + 0.1, 0);
    group.add(light);
    return { group, title: 'Bronze Altar of Burnt Offering', note: 'Exodus 27:1–8. The first thing a worshipper meets inside the gate.', view: [1.25, 1.2, 1.35], update: t => { burn(t); light.intensity = 2.2 + 0.4 * Math.sin(t * 11); } };
}
