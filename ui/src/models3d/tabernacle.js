/** The overview model. Call createTabernacle() and add `.group` to any three.js scene. */
import * as THREE from 'three';
import { Builder, canvasTexture, matte, seeded, std } from './kit.js';
import { contactShadow, fireColumn, flame, glow, smoke, water } from './effects.js';
const W = 11.06, L = 20, PH = 1.86, SH = 2.28;
export function sectionAt(p) {
    if (Math.abs(p.x) > W / 2 || Math.abs(p.z) > L / 2)
        return null;
    if (Math.abs(p.x) < 2.4 && p.z > -8.5 && p.z < -0.35)
        return p.z < -6.7 ? 'most' : 'holy';
    return 'court';
}
export function createTabernacle() {
    const root = new THREE.Group();
    const ticks = [];
    const M = {
        gold: std(0xd2a96c, 0.36, 0.6), bronze: std(0xc99560, 0.34, 0.62), wall: std(0xc9a46b, 0.38, 0.52),
        wallDark: std(0x8a6b40, 0.55, 0.4), floor: matte(0xd3d2cf), base: matte(0xcfcdca),
        cloth: matte(0xe8e6e0, { side: THREE.DoubleSide }),
        purple: matte(0x6b3a8e, { side: THREE.DoubleSide }), crimson: matte(0xa1344c, { side: THREE.DoubleSide }),
        blue: matte(0x45449a, { side: THREE.DoubleSide }), band: std(0xc9a064, 0.5, 0.4),
        robe: matte(0xf1eee7), skin: matte(0xc98f68), hair: matte(0x4a2d1d), sandal: matte(0xb08052),
        bread: std(0xc58d45, 0.65, 0.15), coal: matte(0x4b423d), ember: matte(0x6b3015, { emissive: 0xc04406 }),
        stone: matte(0xb9ac96),
    };
    /** A named object: its parts are merged together and it can be hovered and clicked. */
    function thing(label, x, z, make, data = {}) {
        const g = new THREE.Group();
        g.position.set(x, 0, z);
        g.userData = { label, ...data };
        const b = new Builder();
        make(b, g);
        b.build(g);
        root.add(g);
        return g;
    }
    /* platform */
    thing('', 0, 0, (b, g) => {
        b.box(12.7, 0.42, 21.7, M.base, 0, -0.212, -0.1, 0.04);
        b.add(new THREE.PlaneGeometry(12.6, 21.6), M.floor, [0, 0.001, -0.1], [-Math.PI / 2, 0, 0]);
        const sc = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({ opacity: 0.13 }));
        sc.rotation.x = -Math.PI / 2;
        sc.position.y = -0.425;
        sc.receiveShadow = true;
        sc.raycast = () => { };
        g.add(sc);
    });
    /* courtyard fence and gate */
    function post(b, x, z) {
        b.box(0.28, 0.08, 0.28, M.gold, x, 0.04, z);
        b.box(0.22, 0.07, 0.22, M.gold, x, 0.11, z);
        b.box(0.15, PH - 0.3, 0.15, M.gold, x, (PH - 0.3) / 2 + 0.12, z);
        b.box(0.2, 0.04, 0.2, M.gold, x, PH - 0.17, z);
        b.box(0.24, 0.1, 0.24, M.gold, x, PH - 0.09, z, 0.02);
        b.cyl(0.012, 0.16, 0.11, M.gold, x, PH + 0.01, z, 4, [0, Math.PI / 4, 0]);
    }
    function hanging(b, [x0, z0], [x1, z1], seed) {
        const dx = x1 - x0, dz = z1 - z0, len = Math.hypot(dx, dz), nx = -dz / len, nz = dx / len;
        const top = (u) => PH - 0.2 - 0.11 * Math.sin(Math.PI * u);
        b.sheet((u, v) => {
            const t = top(u), bottom = 0.08 + 0.016 * Math.sin(u * 9 + seed) * Math.sin(Math.PI * u);
            const fold = Math.sin(Math.PI * u) * (0.055 * Math.sin(u * 11 + seed + v * 2.5) * v + 0.03 * Math.sin(v * 5 + u * 4 + seed) * v + 0.04 * Math.sin(Math.PI * v));
            const s = 0.02 + u * 0.96;
            return [x0 + dx * s + nx * fold, t + (bottom - t) * v, z0 + dz * s + nz * fold];
        }, M.cloth, 12, 8);
        b.tube(Array.from({ length: 7 }, (_, i) => { const u = i / 6, s = 0.02 + u * 0.96; return [x0 + dx * s, top(u), z0 + dz * s]; }), 0.028, M.cloth, 10, 5);
    }
    thing('Courtyard fence of fine linen', 0, 0, b => {
        let k = 0;
        const run = (pts) => {
            for (let i = 0; i < pts.length - 1; i++)
                hanging(b, pts[i], pts[i + 1], k++ * 1.7);
            pts.forEach(p => post(b, ...p));
        };
        const side = (x) => Array.from({ length: 11 }, (_, i) => [x, L / 2 - i * 2]);
        run(side(-W / 2));
        run(side(W / 2));
        run(Array.from({ length: 7 }, (_, i) => [-W / 2 + (i * W) / 6, -L / 2]));
        run([[-W / 2, L / 2], [-3.86, L / 2], [-2.13, L / 2]]);
        run([[2.1, L / 2], [3.83, L / 2], [W / 2, L / 2]]);
    }, { section: 'court' });
    thing('Gate of the court: blue, purple and scarlet', 0, L / 2, b => {
        post(b, -2.13, 0);
        post(b, 2.1, 0);
        const cols = [M.purple, M.crimson, M.blue, M.purple, M.crimson, M.blue], x0 = -2.04, w = 4.08 / 6, y = 1.56;
        cols.forEach((mat, i) => {
            const a = x0 + i * w + (i === 3 ? 0.025 : 0), c = x0 + (i + 1) * w - (i === 2 ? 0.025 : 0);
            b.sheet((u, v) => [a + (c - a) * u, y - v * (y - 0.07), 0.04 + 0.055 * Math.sin(u * Math.PI * 3) * (0.35 + 0.65 * v)], mat, 14, 5);
        });
        b.rod([-2.1, y + 0.05, 0.05], [2.08, y + 0.05, 0.05], 0.035, M.gold);
        for (let i = 0; i <= 18; i++)
            b.torus(0.055, 0.018, M.gold, [-1.98 + i * 0.22, y + 0.04, 0.05], [0, Math.PI / 2, 0], 10);
    }, { section: 'court' });
    /* altar of burnt offering */
    thing('Bronze altar of burnt offering', -0.25, 5.65, (b, g) => {
        const m = M.bronze, w = 1.5, d = 1.55, h = 0.78, rnd = seeded(7);
        contactShadow(g, 2.5, 2.6);
        b.box(w + 0.2, 0.11, d + 0.2, m, 0, 0.055, 0);
        b.box(w + 0.08, 0.08, d + 0.08, m, 0, 0.15, 0);
        b.box(w - 0.06, h - 0.2, d - 0.06, m, 0, (h - 0.2) / 2 + 0.16, 0);
        for (const s of [-1, 1]) {
            for (const y of [0.25, 0.65]) {
                b.box(w - 0.08, 0.06, 0.04, m, 0, y, s * (d / 2 - 0.02));
                b.box(0.04, 0.06, d - 0.08, m, s * (w / 2 - 0.02), y, 0);
            }
            for (const t of [-1, 1])
                b.box(0.09, h - 0.16, 0.09, m, s * (w / 2 - 0.04), h / 2 + 0.08, t * (d / 2 - 0.04));
            b.box(w + 0.14, 0.13, 0.14, m, 0, h + 0.02, s * (d / 2 - 0.02));
            b.box(0.14, 0.13, d - 0.1, m, s * (w / 2 - 0.02), h + 0.02, 0);
        }
        for (const x of [-1, 1])
            for (const z of [-1, 1])
                b.horn((x * w) / 2, h + 0.06, (z * d) / 2, 1, m);
        for (let i = -3; i <= 3; i++) {
            b.box(w - 0.2, 0.02, 0.03, m, 0, h - 0.01, i * 0.19);
            b.box(0.03, 0.02, d - 0.2, m, i * 0.19, h - 0.015, 0);
        }
        for (let i = 0; i < 32; i++) {
            const x = (rnd() - 0.5) * 1.1, z = (rnd() - 0.5) * 1.15, hot = Math.hypot(x, z) < 0.3;
            b.add(new THREE.DodecahedronGeometry(0.07 + rnd() * 0.04), hot ? M.ember : M.coal, [x, h - 0.08 + rnd() * 0.04, z], [rnd() * 3, rnd() * 3, 0], [1, 0.65, 1]);
        }
        for (const s of [-1, 1]) {
            const z = s * (d / 2 + 0.09);
            b.rod([-1.45, 0.46, z], [1.45, 0.46, z], 0.048, m);
            b.ball(0.065, m, -1.45, 0.46, z, [1, 1, 1], 10);
            b.ball(0.065, m, 1.45, 0.46, z, [1, 1, 1], 10);
            for (const x of [-0.66, 0.66]) {
                b.torus(0.075, 0.025, m, [x, 0.46, z], [0, Math.PI / 2, 0], 12);
                b.box(0.1, 0.14, 0.08, m, x, 0.46, s * (d / 2 + 0.02));
            }
        }
        ticks.push(flame(g, [0, h, 0], 1.02, 0.29));
        glow(g, 0xffa030, 1.5, [0, h + 0.35, 0.1], 0.55);
    }, { section: 'court', detail: 'altar' });
    thing('Ash vessel', 1.5, 6.4, (b, g) => {
        const m = M.bronze;
        contactShadow(g, 0.8, 0.8);
        b.box(0.42, 0.06, 0.42, m, 0, 0.05, 0);
        for (const s of [-1, 1]) {
            b.box(0.4, 0.34, 0.05, m, 0, 0.24, s * 0.175);
            b.box(0.05, 0.34, 0.3, m, s * 0.175, 0.24, 0);
            b.box(0.42, 0.05, 0.06, m, 0, 0.41, s * 0.19);
            b.box(0.06, 0.05, 0.42, m, s * 0.19, 0.41, 0);
        }
        for (const x of [-1, 1])
            for (const z of [-1, 1])
                b.box(0.07, 0.46, 0.07, m, x * 0.19, 0.23, z * 0.19);
    }, { section: 'court' });
    thing('Bronze laver (basin for washing)', 0, 2.4, (b, g) => {
        contactShadow(g, 2, 2);
        b.lathe([[0, 0], [0.5, 0], [0.52, 0.05], [0.47, 0.1], [0.38, 0.13], [0.29, 0.2], [0.27, 0.27], [0.36, 0.3], [0.55, 0.38], [0.68, 0.52], [0.75, 0.68], [0.77, 0.8], [0.75, 0.85], [0.69, 0.85], [0.66, 0.8], [0.64, 0.7], [0.55, 0.58], [0, 0.52]], M.bronze, 0, 0, 0, 36);
        for (const [r, y] of [[0.76, 0.82], [0.3, 0.25], [0.5, 0.06]])
            b.torus(r, 0.025, M.bronze, [0, y, 0], [Math.PI / 2, 0, 0], 36);
        ticks.push(water(g, 0.665, 0.765, std(0x78b4cc, 0.14, 0.15), 32));
    }, { section: 'court', detail: 'laver' });
    /* sanctuary */
    function pillar(b, x, z, h = SH, w = 0.25, gold = M.gold) {
        b.box(w + 0.14, 0.11, w + 0.14, M.gold, x, 0.055, z);
        b.box(w + 0.07, 0.08, w + 0.07, M.gold, x, 0.15, z);
        b.box(w, h - 0.3, w, M.gold, x, (h - 0.3) / 2 + 0.17, z);
        b.box(w + 0.07, 0.06, w + 0.07, M.gold, x, h - 0.15, z);
        b.box(w + 0.14, 0.13, w + 0.14, M.gold, x, h - 0.055, z);
    }
    function boardWall(b, x0, z0, x1, z1) {
        const len = Math.hypot(x1 - x0, z1 - z0);
        b.at([(x0 + x1) / 2, 0, (z0 + z1) / 2], [0, -Math.atan2(z1 - z0, x1 - x0), 0], [1, 1, 1], () => {
            b.box(len, SH - 0.1, 0.13, M.wallDark, 0, (SH - 0.1) / 2, 0);
            const n = Math.round(len / 0.42), bw = len / n;
            for (let i = 0; i < n; i++)
                b.box(bw - 0.028, SH - 0.14, 0.2, M.wall, -len / 2 + bw * (i + 0.5), (SH - 0.14) / 2 + 0.04, 0, 0.022);
            b.box(len + 0.04, 0.15, 0.29, M.gold, 0, SH - 0.075, 0, 0.02);
            b.box(len + 0.04, 0.14, 0.27, M.gold, 0, 0.07, 0);
            b.box(len, 0.05, 0.24, M.gold, 0, 0.165, 0);
        });
    }
    /** Curtain gathered toward the outer post. */
    function tied(b, xo, xi, z, top, colors, gold = M.gold, band = M.band) {
        const ease = (a, c, t) => a + (c - a) * t * t * (3 - 2 * t);
        const width = (v) => (v < 0.6 ? ease(1, 0.34, v / 0.6) : ease(0.34, 0.66, (v - 0.6) / 0.4));
        colors.forEach((mat, k) => b.sheet((u, v) => {
            const t = (k + u) / 2, w = width(v);
            return [xo + (xi - xo) * t * w, top - v * (top - 0.08), z + 0.065 * Math.sin(t * Math.PI * 9) * (0.6 + 0.4 * w) + 0.07 * Math.sin(Math.PI * v)];
        }, mat, 16, 14));
        b.torus(0.5, 0.085, band, [xo + (xi - xo) * 0.17, top - 0.6 * (top - 0.08), z + 0.07], [Math.PI / 2, 0, 0], 18, [Math.abs(xi - xo) * 0.37, 0.24, 0.8]);
        b.rod([xo, top + 0.04, z + 0.03], [xi, top + 0.04, z + 0.03], 0.035, gold);
        for (let i = 0; i < 5; i++)
            b.torus(0.055, 0.018, gold, [xo + ((xi - xo) * (i + 0.5)) / 5, top + 0.03, z + 0.03], [0, Math.PI / 2, 0], 10);
    }
    const xl = -2.22, xr = 2.24, zf = -0.48, zb = -8.35;
    thing('The sanctuary: gold-covered boards', 0, 0, (b, g) => {
        boardWall(b, xl, zf, xl, zb);
        boardWall(b, xr, zb, xr, zf);
        boardWall(b, xl, zb, xr, zb);
        for (const x of [xl, xr]) {
            pillar(b, x, zf);
            pillar(b, x, zb, SH + 0.02, 0.23);
        }
        for (const x of [xl, xr])
            contactShadow(g, 0.9, 8.4, x, (zf + zb) / 2, 0.45);
    });
    thing('Entrance screen of the Holy Place', 0, 0, b => {
        pillar(b, -1.05, -0.48);
        pillar(b, 1.08, -0.48);
        b.rod([-1.05, 1.98, -0.48], [1.08, 1.98, -0.48], 0.055, M.gold);
        tied(b, -2.1, -1.14, -0.5, 2.03, [M.crimson, M.blue]);
        tied(b, 2.12, 1.18, -0.5, 2.03, [M.crimson, M.blue]);
    }, { section: 'holy' });
    const veilTexture = canvasTexture(256, 320, x => {
        x.fillStyle = '#6b3a8e';
        x.fillRect(0, 0, 256, 320);
        for (let i = 0; i < 256; i += 3) {
            x.fillStyle = i % 2 ? 'rgba(255,255,255,.04)' : 'rgba(0,0,0,.05)';
            x.fillRect(i, 0, 1.5, 320);
        }
        x.fillStyle = '#c79c55';
        x.fillRect(0, 15, 256, 17);
        x.fillRect(0, 286, 256, 15);
        x.beginPath();
        for (let i = 0; i <= 44; i++) {
            const a = (i / 44) * Math.PI * 2, r = (i % 2 ? 60 : 67) + 11 * Math.sin(i * 0.9) + 6 * Math.sin(i * 2.9);
            x[i ? 'lineTo' : 'moveTo'](128 + Math.cos(a) * r, 152 + Math.sin(a) * r * 1.12);
        }
        x.closePath();
        x.fill();
        x.fillStyle = '#a97f42';
        x.beginPath();
        x.ellipse(134, 156, 31, 40, 0.2, 0, 7);
        x.fill();
    });
    const zv = -6.7;
    thing('Pillars of the veil', 0, 0, b => {
        b.box(0.13, 2.22, 1.45, M.purple, -0.78, 1.11, -7.53);
        b.box(0.17, 0.09, 1.45, M.purple, -0.78, 2.26, -7.53);
    });
    // The veil has its own materials so that it can fade by itself.
    const veilMats = {
        cloth: new THREE.MeshLambertMaterial({ map: veilTexture, side: THREE.DoubleSide, transparent: true }),
        crimson: matte(0xa1344c, { side: THREE.DoubleSide, transparent: true }),
        blue: matte(0x45449a, { side: THREE.DoubleSide, transparent: true }),
        gold: std(0xd2a96c, 0.36, 0.6, { transparent: true }),
        band: std(0xc9a064, 0.5, 0.4, { transparent: true }),
    };
    const veil = thing('The veil before the Most Holy Place', 0, 0, b => {
        for (const x of [-2.02, -0.78, 0.7, 2.04])
            pillar(b, x, zv, 2.2, 0.2, veilMats.gold);
        tied(b, -1.92, -0.86, zv, 1.98, [veilMats.crimson, veilMats.blue], veilMats.gold, veilMats.band);
        tied(b, 1.94, 0.79, zv, 1.98, [veilMats.crimson, veilMats.blue], veilMats.gold, veilMats.band);
        b.sheet((u, v) => [-0.68 + u * 1.28, 1.98 - v * 1.9, zv + 0.04 + 0.045 * Math.sin(u * Math.PI * 7) * (0.4 + 0.6 * v)], veilMats.cloth, 36, 8);
        b.rod([-0.78, 2.02, zv + 0.05], [0.7, 2.02, zv + 0.05], 0.035, veilMats.gold);
        for (let i = 0; i < 7; i++)
            b.torus(0.055, 0.018, veilMats.gold, [-0.6 + i * 0.19, 2.01, zv + 0.05], [0, Math.PI / 2, 0], 10);
    });
    /* ark of the covenant (simple version) */
    thing('Ark of the Covenant', 0, -7.55, (b, g) => {
        contactShadow(g, 1.6, 1.3);
        for (const x of [-0.45, 0.45])
            for (const z of [-0.27, 0.27])
                b.box(0.12, 0.12, 0.12, M.gold, x, 0.06, z);
        b.box(1.02, 0.48, 0.64, M.gold, 0, 0.36, 0, 0.02);
        b.box(1.12, 0.07, 0.74, M.gold, 0, 0.63, 0, 0.02);
        for (const s of [-1, 1]) {
            for (let i = 0; i < 13; i++)
                b.cyl(0, 0.035, 0.08, M.gold, -0.5 + (i * 1) / 12, 0.7, s * 0.34, 5);
            for (let i = 1; i < 7; i++)
                b.cyl(0, 0.035, 0.08, M.gold, s * 0.53, 0.7, -0.34 + (i * 0.68) / 7, 5);
            b.rod([-0.74, 0.42, s * 0.37], [0.74, 0.42, s * 0.37], 0.03, M.gold);
            for (const x of [-0.38, 0.38])
                b.torus(0.05, 0.018, M.gold, [x, 0.42, s * 0.36], [0, Math.PI / 2, 0], 10);
            // kneeling cherub facing the centre
            b.at([s * 0.36, 0.66, 0], [0, s > 0 ? Math.PI : 0, 0], [1, 1, 1], () => {
                b.box(0.24, 0.1, 0.18, M.gold, -0.02, 0.05, 0, 0.04);
                b.rod([-0.04, 0.08, 0], [0.02, 0.3, 0], 0.075, M.gold, 10, 0.055);
                b.ball(0.065, M.gold, 0.045, 0.37, 0);
                for (const side of [-1, 1]) {
                    for (let k = 0; k < 6; k++) {
                        const t = k / 5, x = -0.08 + t * 0.36, y = 0.34 + Math.sin(t * Math.PI * 0.62) * 0.24;
                        b.ball(0.075, M.gold, x, y, side * (0.1 + 0.07 * Math.sin(t * Math.PI)), [1.1 - t * 0.2, 0.5 - t * 0.25, 0.22], 8);
                    }
                    b.tube([[-0.02, 0.24, side * 0.05], [-0.09, 0.42, side * 0.13], [0.07, 0.55, side * 0.17], [0.29, 0.57, side * 0.1]], 0.02, M.gold, 12, 6);
                }
            });
        }
    }, { section: 'most', detail: 'ark' });
    /* lampstand: south side (left in the reference pictures) */
    thing('Golden lampstand (menorah)', -1.48, -4.15, (b, g) => {
        const m = M.gold, lightY = 1.63 * 0.83;
        contactShadow(g, 1.1, 1.1);
        b.at([0, 0, 0], [0, 0, 0], [1, 0.83, 1], () => {
            b.lathe([[0, 0], [0.34, 0], [0.35, 0.05], [0.27, 0.08], [0.25, 0.13], [0.13, 0.19], [0.08, 0.26], [0.001, 0.27]], m, 0, 0, 0, 8);
            b.cyl(0.04, 0.055, 1.3, m, 0, 0.87, 0);
            for (const y of [0.34, 0.52, 0.71, 0.9])
                b.ball(0.075, m, 0, y, 0, [1, 0.7, 1], 12);
            [0.2, 0.39, 0.58].forEach(r => b.tube(Array.from({ length: 17 }, (_, k) => {
                const a = Math.PI + (k / 16) * Math.PI;
                return [0, 1.52 + Math.sin(a) * r * 1.08, Math.cos(a) * r];
            }), 0.042, m, 24, 8));
            for (const z of [-0.58, -0.39, -0.2, 0, 0.2, 0.39, 0.58]) {
                b.lathe([[0, 0], [0.035, 0], [0.07, 0.07], [0.055, 0.075], [0, 0.06]], m, 0, 1.5, z, 12);
                b.cyl(0.024, 0.024, 0.08, M.robe, 0, 1.6, z, 6);
            }
        });
        for (const z of [-0.58, -0.39, -0.2, 0, 0.2, 0.39, 0.58]) {
            ticks.push(flame(g, [0, lightY, z], 0.14, 0.042, 1));
            glow(g, 0xffa838, 0.2, [0, lightY + 0.06, z], 0.45);
        }
        const light = new THREE.PointLight(0xffa233, 1.7, 3.2, 1.5);
        light.position.set(-0.4, 1.95, 0.1);
        g.add(light);
        glow(g, 0xffaa30, 1.5, [-0.6, 1.3, 0.4], 0.2);
    }, { section: 'holy', detail: 'menorah' });
    /* table of showbread: opposite the lampstand */
    thing('Table of the bread of the Presence', 1.32, -2.35, (b, g) => {
        const m = M.gold;
        contactShadow(g, 1.3, 1.8);
        b.box(0.72, 0.09, 1.15, m, 0, 0.56, 0);
        b.box(0.78, 0.035, 1.21, m, 0, 0.615, 0);
        b.box(0.62, 0.09, 1.05, m, 0, 0.48, 0);
        for (const x of [-0.27, 0.27])
            for (const z of [-0.46, 0.46]) {
                b.box(0.085, 0.52, 0.085, m, x, 0.26, z);
                b.box(0.12, 0.06, 0.12, m, x, 0.03, z);
            }
        for (const x of [-0.43, 0.43]) {
            b.rod([x, 0.47, -0.95], [x, 0.47, 0.95], 0.033, m);
            b.ball(0.045, m, x, 0.47, -0.95, [1, 1, 1], 8);
            b.ball(0.045, m, x, 0.47, 0.95, [1, 1, 1], 8);
            for (const z of [-0.46, 0.46])
                b.torus(0.05, 0.018, m, [x, 0.47, z], [0, 0, 0], 10);
        }
        for (const z of [-0.27, 0.28])
            for (let i = 0; i < 6; i++)
                b.lathe([[0, 0], [0.17, 0], [0.205, 0.012], [0.2, 0.032], [0.165, 0.044], [0, 0.047]], M.bread, 0.006 * (i % 2), 0.635 + i * 0.046, z, 18);
    }, { section: 'holy', detail: 'table' });
    /* altar of incense: before the veil */
    thing('Golden altar of incense', 0, -5.3, (b, g) => {
        const m = M.gold;
        contactShadow(g, 1.2, 1.2);
        b.box(0.68, 0.09, 0.68, m, 0, 0.045, 0);
        b.box(0.6, 0.07, 0.6, m, 0, 0.12, 0);
        b.box(0.5, 0.74, 0.5, m, 0, 0.52, 0);
        for (const x of [-0.23, 0.23])
            for (const z of [-0.23, 0.23])
                b.box(0.08, 0.74, 0.08, m, x, 0.52, z);
        b.box(0.62, 0.07, 0.62, m, 0, 0.91, 0);
        b.box(0.68, 0.06, 0.68, m, 0, 0.97, 0);
        for (const x of [-0.27, 0.27])
            for (const z of [-0.27, 0.27])
                b.horn(x, 0.99, z, 0.6, m);
        for (const s of [-1, 1])
            for (let i = -2; i <= 2; i++) {
                b.cyl(0, 0.045, 0.08, m, i * 0.095, 1.04, s * 0.3, 4);
                b.cyl(0, 0.045, 0.08, m, s * 0.3, 1.04, i * 0.095, 4);
            }
        b.lathe([[0, 0], [0.06, 0], [0.12, 0.04], [0.15, 0.1], [0.13, 0.1], [0.1, 0.05], [0, 0.04]], m, 0, 1.0, 0, 16);
        for (const z of [-0.34, 0.34]) {
            b.rod([-0.8, 0.66, z], [0.8, 0.66, z], 0.028, m);
            b.ball(0.04, m, -0.8, 0.66, z, [1, 1, 1], 8);
            b.ball(0.04, m, 0.8, 0.66, z, [1, 1, 1], 8);
        }
        ticks.push(smoke(g, [0, 1.12, 0], 1.3, 0.13));
    }, { section: 'holy', detail: 'incense' });
    /* priests */
    function priest(x, z, face, pose = false) {
        thing('Priest in white linen', x, z, (b, g) => {
            contactShadow(g, 0.8, 0.8);
            g.rotation.y = face;
            for (const s of [-1, 1])
                b.ball(0.07, M.sandal, s * 0.08, 0.04, 0.08, [0.85, 0.55, 1.45], 8);
            b.at([0, 0, 0], [0, 0, 0], [1, 1, 0.82], () => {
                b.lathe([[0, 0.05], [0.2, 0.055], [0.195, 0.1], [0.165, 0.35], [0.14, 0.55], [0.15, 0.66], [0.17, 0.76], [0.155, 0.83], [0.08, 0.89], [0, 0.9]], M.robe, 0, 0, 0, 16);
                b.cyl(0.147, 0.147, 0.065, M.band, 0, 0.55, 0, 16);
            });
            b.box(0.055, 0.24, 0.025, M.band, 0.04, 0.42, 0.128);
            for (const s of [-1, 1]) {
                const hand = pose ? [s * 0.11, 0.6, 0.3] : [s * 0.24, 0.47, 0.02];
                const shoulder = [s * 0.14, 0.8, 0], elbow = pose ? [s * 0.19, 0.62, 0.07] : [s * 0.215, 0.63, 0];
                b.rod(shoulder, elbow, 0.062, M.robe, 8);
                b.ball(0.062, M.robe, ...shoulder, [1, 1, 1], 8);
                b.ball(0.062, M.robe, ...elbow, [1, 1, 1], 8);
                b.rod(elbow, hand, 0.053, M.robe, 8);
                b.ball(0.042, M.skin, hand[0], hand[1] - 0.03, hand[2] + (pose ? 0.02 : 0), [1, 1, 1], 8);
                b.ball(0.012, M.coal, s * 0.042, 1.048, 0.108, [1, 1, 1], 6);
            }
            b.cyl(0.05, 0.06, 0.07, M.skin, 0, 0.9, 0, 8);
            b.ball(0.118, M.skin, 0, 1.02, 0);
            b.ball(0.122, M.hair, 0, 1.025, -0.028, [1.02, 1, 0.92]);
            b.ball(0.092, M.hair, 0, 0.945, 0.06, [1, 1.15, 0.72], 10);
            b.ball(0.045, M.hair, 0, 0.99, 0.108, [1.35, 0.4, 0.5], 8);
            b.ball(0.022, M.skin, 0, 1.022, 0.117, [1, 1, 1], 8);
            b.cyl(0.122, 0.126, 0.075, M.robe, 0, 1.11, -0.005, 16);
            b.ball(0.122, M.robe, 0, 1.145, -0.005, [1, 0.62, 1]);
        }, { section: 'court' });
    }
    priest(-2.4, 5.3, 0.5);
    priest(-3.3, 0.55, 0.35);
    priest(1.4, 2.15, -1.35, true);
    priest(3.1, -2.1, 0.15);
    const fire = fireColumn([-0.15, 1.45, -7.6], 11.8, 2.5);
    root.add(fire.object);
    return {
        group: root,
        fire,
        update: t => { ticks.forEach(f => f(t)); fire.update(t); },
        setVeilOpacity: v => {
            Object.values(veilMats).forEach(m => { m.opacity = v; m.depthWrite = v > 0.99; });
            veil.children.forEach(c => (c.castShadow = v > 0.99));
        },
    };
}
