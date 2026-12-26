import * as THREE from 'three';
import { canvasTexture, matte, seeded, std } from '../kit.js';
import { extrude, gold, goldSatin, leafShape, part, pole } from './common.js';
function tabletTexture(numerals) {
    return canvasTexture(256, 384, g => {
        const rnd = seeded(numerals.length + numerals[0].length);
        g.fillStyle = '#c3b69e';
        g.fillRect(0, 0, 256, 384);
        for (let i = 0; i < 2400; i++) {
            g.fillStyle = rnd() > 0.5 ? 'rgba(90,75,55,.16)' : 'rgba(255,248,232,.2)';
            g.fillRect(rnd() * 256, rnd() * 384, 1 + rnd() * 3, 1 + rnd() * 3);
        }
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.font = 'bold 46px Georgia, serif';
        numerals.forEach((n, i) => {
            const y = 92 + i * 58;
            g.fillStyle = 'rgba(255,250,235,.65)';
            g.fillText(n, 130, y + 2);
            g.fillStyle = '#4f4231';
            g.fillText(n, 128, y);
            g.fillRect(30, y, 34, 4);
            g.fillRect(192, y, 34, 4);
        });
    });
}
export function create() {
    const group = new THREE.Group(), m = gold(), inner = goldSatin();
    inner.color.set(0xa87c38);
    const W = 2.3, D = 1.15, BASE = 0.2, TOP = 1.45;
    part(group, 'Chest of acacia wood overlaid with gold, front opened to show the contents', b => {
        const h = TOP - BASE, mid = BASE + h / 2;
        b.box(W, 0.1, D, m, 0, BASE + 0.05, 0);
        b.box(W - 0.16, 0.012, D - 0.14, inner, 0, BASE + 0.106, 0, 0);
        b.box(W, h, 0.08, inner, 0, mid, -D / 2 + 0.04);
        for (const s of [-1, 1]) {
            b.box(0.08, h, D, inner, s * (W / 2 - 0.04), mid, 0);
            // panel moulding on the end
            for (const z of [-0.36, 0.36])
                b.box(0.025, 0.82, 0.05, m, s * (W / 2 + 0.008), mid - 0.03, z);
            for (const y of [mid - 0.45, mid + 0.39])
                b.box(0.025, 0.05, 0.77, m, s * (W / 2 + 0.008), y, 0);
            for (const z of [-1, 1]) {
                const x = s * (W / 2 - 0.07), zz = z * (D / 2 - 0.05);
                b.box(0.17, h, 0.14, m, x, mid, zz);
                b.box(0.21, BASE, 0.19, m, x, BASE / 2, zz, 0.02);
                b.box(0.22, 0.06, 0.2, m, x, BASE + 0.13, zz);
            }
        }
        b.box(W, 0.14, 0.07, m, 0, BASE + 0.05, D / 2 - 0.02);
        b.box(W, 0.17, 0.07, m, 0, TOP - 0.085, D / 2 - 0.035);
        b.box(W - 0.3, 0.03, 0.09, m, 0, BASE + 0.14, D / 2 - 0.02);
    });
    part(group, 'Mercy seat (atonement cover) of pure gold, with its crown', b => {
        b.box(W + 0.1, 0.07, D + 0.1, m, 0, TOP + 0.035, 0, 0.02);
        b.box(W + 0.22, 0.09, D + 0.22, m, 0, TOP + 0.115, 0, 0.025);
        const leaf = () => extrude(leafShape(0.13, 0.075), 0.012, 0.01);
        for (let i = 0; i < 31; i++)
            for (const s of [-1, 1])
                b.add(leaf(), m, [-1.14 + i * 0.076, TOP - 0.03, s * (D / 2 + 0.035)], [s * 0.35, 0, Math.PI / 2]);
        for (let i = 0; i < 15; i++)
            for (const s of [-1, 1])
                b.add(leaf(), m, [s * (W / 2 + 0.035), TOP - 0.03, -0.54 + i * 0.077], [0, Math.PI / 2, Math.PI / 2]);
        // fleur-de-lis edging
        const fleur = (x, z, turn) => b.at([x, TOP + 0.16, z], [0, turn, 0], [1, 1, 1], () => {
            b.add(extrude(leafShape(0.11, 0.05), 0.014, 0.007), m, [0, 0, 0], [0, 0, Math.PI / 2]);
            for (const s of [-1, 1])
                b.torus(0.028, 0.009, m, [s * 0.028, 0.03, 0], [0, 0, 0], 14);
        });
        for (let i = 0; i <= 20; i++)
            for (const s of [-1, 1])
                fleur(-1.16 + i * 0.116, s * (D / 2 + 0.07), 0);
        for (let i = 1; i < 10; i++)
            for (const s of [-1, 1])
                fleur(s * (W / 2 + 0.07), -0.64 + i * 0.128, Math.PI / 2);
    });
    /* cherubim */
    const LID = TOP + 0.16;
    function wing(b, side) {
        const curve = new THREE.CubicBezierCurve3(new THREE.Vector3(-0.09, 0.44, side * 0.1), new THREE.Vector3(-0.42, 1.06, side * 0.4), new THREE.Vector3(0.06, 1.1, side * 0.55), new THREE.Vector3(0.56, 1.0, side * 0.24));
        b.tube(curve.getPoints(14).map(v => v.toArray()), 0.032, m, 36, 10);
        const feather = (from, dir, len, width, lift) => {
            const x = dir.clone().normalize();
            const z = new THREE.Vector3(0, 0, side).addScaledVector(x, -x.z * side).normalize();
            const y = new THREE.Vector3().crossVectors(z, x);
            const g = extrude(leafShape(len, width), 0.008, 0.008);
            g.applyMatrix4(new THREE.Matrix4().makeBasis(x, y, z).setPosition(from.clone().addScaledVector(z, lift * side * z.z)));
            b.add(g, m);
        };
        for (let row = 0; row < 3; row++) {
            const n = [15, 14, 12][row];
            for (let i = 0; i < n; i++) {
                const t = 0.1 + (i / (n - 1)) * 0.9;
                const tangent = curve.getTangent(t);
                const down = new THREE.Vector3(-0.8, -0.65, side * 0.25).lerp(tangent, Math.pow(t, 1.1));
                const len = [0.23, 0.16, 0.1][row] * (0.75 + 0.45 * Math.sin(Math.PI * Math.min(1, t * 0.85 + 0.1)));
                feather(curve.getPoint(t), down, len, [0.072, 0.064, 0.055][row], row * 0.018 + (i % 2) * 0.003);
            }
        }
    }
    for (const s of [-1, 1]) {
        part(group, 'Cherub of hammered gold, wings spread over the mercy seat (Exodus 25:18–20)', b => {
            b.at([s * 0.76, LID, 0], [0, s > 0 ? Math.PI : 0, 0], [1.28, 1.28, 1.2], () => {
                // folded legs, feet and robe
                for (const z of [-0.085, 0.085]) {
                    b.rod([0.17, 0.075, z], [-0.17, 0.065, z], 0.062, m, 16);
                    b.ball(0.078, m, 0.17, 0.078, z);
                    b.ball(0.05, m, -0.22, 0.05, z, [1.5, 0.8, 0.9]);
                    b.rod([0.16, 0.09, z], [-0.06, 0.21, z * 0.7], 0.072, m, 16);
                }
                b.ball(0.15, m, -0.07, 0.19, 0, [1, 0.85, 1.05], 20);
                b.rod([-0.08, 0.18, 0], [-0.015, 0.48, 0], 0.12, m, 20, 0.092);
                b.torus(0.116, 0.018, m, [-0.064, 0.255, 0], [Math.PI / 2, 0.2, 0], 24);
                b.ball(0.11, m, -0.01, 0.46, 0, [0.85, 0.8, 1.15], 20);
                // arms, hands together before the chest
                for (const z of [-1, 1]) {
                    b.rod([-0.01, 0.47, z * 0.12], [0.07, 0.33, z * 0.13], 0.042, m, 12);
                    b.rod([0.07, 0.33, z * 0.13], [0.18, 0.41, z * 0.022], 0.035, m, 12);
                    b.ball(0.043, m, 0.07, 0.33, z * 0.13);
                    b.ball(0.03, m, 0.195, 0.43, z * 0.015, [0.8, 1.5, 0.6]);
                }
                // bowed head with hair
                b.rod([-0.01, 0.5, 0], [0.03, 0.58, 0], 0.035, m, 12);
                b.ball(0.085, m, 0.055, 0.625, 0, [0.95, 1.08, 0.92], 24);
                b.ball(0.02, m, 0.138, 0.605, 0, [1, 1.2, 0.8]);
                const rnd = seeded(31);
                for (let i = 0; i < 46; i++) {
                    const a = rnd() * Math.PI * 2, e = rnd() * 1.5 - 0.35;
                    const x = Math.cos(a) * Math.cos(e), y = Math.sin(e), z = Math.sin(a) * Math.cos(e);
                    if (x > 0.35 && y < 0.55)
                        continue;
                    b.ball(0.033, m, 0.048 + x * 0.078, 0.635 + y * 0.085, z * 0.076, [1, 1, 1], 8);
                }
                wing(b, -1);
                wing(b, 1);
            });
        });
    }
    /* poles: whole at the back, short ends at the front so the opening stays clear */
    part(group, 'Carrying poles, never to be removed (Exodus 25:15)', b => {
        const y = 0.82, z = D / 2 + 0.11;
        pole(b, m, 'x', -1.95, 1.95, y, -z, 0.062);
        pole(b, m, 'x', -1.95, -0.96, y, z, 0.062);
        pole(b, m, 'x', 0.96, 1.95, y, z, 0.062);
        for (const x of [-1.07, 1.07])
            for (const s of [-1, 1]) {
                b.torus(0.1, 0.038, m, [x, y, s * z], [0, Math.PI / 2, 0], 28);
                b.box(0.12, 0.12, 0.1, m, x, y, s * (D / 2 + 0.03));
            }
    });
    /* contents */
    const floor = BASE + 0.115;
    const stone = std(0xb7aa92, 0.92);
    [['I', 'II', 'III', 'IV', 'V'], ['VI', 'VII', 'VIII', 'IX', 'X']].forEach((numerals, i) => {
        part(group, `Tablet of the testimony: commandments ${i ? '6 to 10' : '1 to 5'}`, b => {
            const s = new THREE.Shape();
            s.moveTo(-0.2, 0);
            s.lineTo(0.2, 0);
            s.lineTo(0.2, 0.52);
            s.absarc(0, 0.52, 0.2, 0, Math.PI, false);
            s.closePath();
            const face = new THREE.ShapeGeometry(s, 24);
            const p = face.attributes.position, uv = face.attributes.uv;
            for (let k = 0; k < p.count; k++)
                uv.setXY(k, (p.getX(k) + 0.2) / 0.4, p.getY(k) / 0.72);
            b.at([-0.64 + i * 0.45, floor + 0.01, -0.08], [-0.13, i ? -0.04 : 0.08, 0], [1, 1, 1], () => {
                b.add(extrude(s, 0.07, 0.012), stone);
                b.add(face, std(0xffffff, 0.9, 0, { map: tabletTexture(numerals) }), [0, 0, 0.049]);
            });
        });
    });
    part(group, 'Golden pot of manna (Exodus 16:33)', b => {
        const x = 0.48, z = 0.1;
        b.lathe([[0.001, 0], [0.13, 0], [0.14, 0.035], [0.09, 0.07], [0.17, 0.15], [0.23, 0.27], [0.235, 0.36], [0.19, 0.46], [0.11, 0.53], [0.105, 0.6], [0.155, 0.65], [0.15, 0.675], [0.115, 0.67], [0.085, 0.61], [0.001, 0.6]], m, x, floor, z, 48);
        for (const s of [-1, 1])
            b.tube([[x + s * 0.11, floor + 0.6, z], [x + s * 0.25, floor + 0.59, z], [x + s * 0.28, floor + 0.47, z], [x + s * 0.21, floor + 0.4, z]], 0.025, m, 24, 10);
        for (const [r, y] of [[0.233, 0.3], [0.23, 0.38], [0.11, 0.55]])
            b.torus(r, 0.011, m, [x, floor + y, z], [Math.PI / 2, 0, 0], 40);
        for (let i = 0; i < 26; i++)
            b.box(0.012, 0.085, 0.012, m, x + Math.cos((i / 26) * Math.PI * 2) * 0.237, floor + 0.34, z + Math.sin((i / 26) * Math.PI * 2) * 0.237, 0, [0, 0, i % 2 ? 0.6 : -0.6]);
        const manna = matte(0xf6eeda, { emissive: 0x2a261c }), rnd = seeded(13);
        for (let i = 0; i < 90; i++) {
            const a = rnd() * Math.PI * 2, r = Math.sqrt(rnd()) * 0.11;
            b.ball(0.022, manna, x + Math.cos(a) * r, floor + 0.66 + (0.11 - r) * 0.7 * rnd(), z + Math.sin(a) * r, [1, 0.8, 1], 6);
        }
        for (let i = 0; i < 16; i++)
            b.ball(0.018, manna, x - 0.12 + rnd() * 0.4, floor + 0.012, z + 0.17 + rnd() * 0.14, [1, 0.7, 1], 6);
    });
    part(group, "Aaron's rod that budded, with blossoms and almonds (Numbers 17:8)", b => {
        const wood = std(0x74472a, 0.85), leaf = std(0x4f9a3a, 0.65, 0, { side: THREE.DoubleSide });
        const petal = matte(0xfff7f2, { side: THREE.DoubleSide, emissive: 0x332a2a }), heart = matte(0xf0b429), almond = std(0xa9b46a, 0.8);
        const y = floor + 0.05;
        const stem = [[-0.92, y, 0.36], [-0.45, y + 0.01, 0.31], [0, y, 0.34], [0.45, y + 0.015, 0.28], [0.93, y + 0.03, 0.22]];
        b.tube(stem, 0.035, wood, 60, 10);
        b.ball(0.047, wood, ...stem[0]);
        const twigs = [[[-0.4, y, 0.31], [-0.33, y + 0.09, 0.39]], [[0.18, y, 0.32], [0.26, y + 0.14, 0.36]], [[0.55, y, 0.27], [0.62, y + 0.1, 0.18]], [[0.8, y + 0.02, 0.24], [0.9, y + 0.13, 0.31]]];
        twigs.forEach(t => b.tube(t, 0.015, wood, 8, 6));
        const leaves = [[-0.34, 0.09, 0.39, 0.4], [-0.2, 0.03, 0.37, -0.9], [0.62, 0.1, 0.18, 2.4], [0.9, 0.13, 0.31, -0.3], [0.91, 0.04, 0.23, -0.8], [0.73, 0.04, 0.26, 1.9], [0.27, 0.14, 0.36, 2.6]];
        leaves.forEach(([x, dy, z, a]) => b.add(extrude(leafShape(0.13, 0.075), 0.004, 0.004), leaf, [x, y + dy, z], [-1.1, a, 0.25]));
        for (const [x, dy, z] of [[0.19, 0.11, 0.42], [0.36, 0.09, 0.35], [-0.36, 0.11, 0.4]]) {
            for (let i = 0; i < 5; i++) {
                const a = (i / 5) * Math.PI * 2;
                b.ball(0.032, petal, x + Math.cos(a) * 0.036, y + dy, z + Math.sin(a) * 0.036, [1, 0.28, 1], 12);
            }
            b.ball(0.016, heart, x, y + dy + 0.012, z, [1, 1, 1], 10);
        }
        for (const [x, dy, z, a] of [[0.63, 0.06, 0.2, 0.5], [0.5, -0.01, 0.34, -0.6]])
            b.add(new THREE.SphereGeometry(0.035, 14, 10), almond, [x, y + dy, z], [0, a, 0.4], [1.7, 0.85, 0.85]);
    });
    return { group, title: 'Ark of the Covenant', note: 'Hebrews 9:4 names its contents: the pot of manna, Aaron\'s rod and the tablets.', view: [-0.6, 0.58, 1.8] };
}
