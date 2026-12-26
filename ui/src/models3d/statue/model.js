/** The statue of Nebuchadnezzar's dream (Daniel 2). */
import * as THREE from 'three';
import { Builder, seeded, std } from '../kit.js';
import { extrude, leafShape } from '../detail/common.js';
/* ───────── unpacking the sculpted meshes ───────── */
function bytes(s) {
    const raw = atob(s), a = new Uint8Array(raw.length);
    for (let i = 0; i < raw.length; i++)
        a[i] = raw.charCodeAt(i);
    return a.buffer;
}
function unpack(d) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(Float32Array.from(new Int16Array(bytes(d.p)), v => v / 1000), 3));
    g.setIndex(new THREE.BufferAttribute(new Uint16Array(bytes(d.i)), 1));
    g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(bytes(d.n)), 3, true));
    return g;
}
/** The triangles whose centre is between two heights, sharing the vertex data so the shading has no seam. */
function band(g, lo, hi) {
    const p = g.attributes.position, ix = g.index, keep = [];
    for (let t = 0; t < ix.count; t += 3) {
        const [a, b, c] = [ix.getX(t), ix.getX(t + 1), ix.getX(t + 2)];
        const y = (p.getY(a) + p.getY(b) + p.getY(c)) / 3;
        if (y >= lo && y < hi)
            keep.push(a, b, c);
    }
    const out = new THREE.BufferGeometry();
    for (const [name, attr] of Object.entries(g.attributes))
        out.setAttribute(name, attr);
    out.setIndex(keep);
    out.computeBoundingSphere();
    return out;
}
/** Cuts a mesh along a level line, so two metals meet in a clean edge. */
function slice(g, level, above) {
    const p = g.attributes.position, n = g.attributes.normal, ix = g.index;
    const pos = [], nor = [];
    const vertex = (i) => [p.getX(i), p.getY(i), p.getZ(i), n.getX(i), n.getY(i), n.getZ(i)];
    const keeps = (v) => v[1] >= level === above;
    for (let t = 0; t < ix.count; t += 3) {
        const tri = [vertex(ix.getX(t)), vertex(ix.getX(t + 1)), vertex(ix.getX(t + 2))], poly = [];
        tri.forEach((a, k) => {
            const b = tri[(k + 1) % 3];
            if (keeps(a))
                poly.push(a);
            if (keeps(a) !== keeps(b)) {
                const f = (level - a[1]) / (b[1] - a[1]);
                poly.push(a.map((v, j) => v + (b[j] - v) * f));
            }
        });
        for (let k = 1; k + 1 < poly.length; k++)
            for (const v of [poly[0], poly[k], poly[k + 1]]) {
                pos.push(v[0], v[1], v[2]);
                nor.push(v[3], v[4], v[5]);
            }
    }
    const out = new THREE.BufferGeometry();
    out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    out.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    return out;
}
/* ───────── bronze that turns to iron, and iron mixed with clay ───────── */
function noise(x, y, z) {
    const hash = (a, b, c) => {
        const s = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453;
        return s - Math.floor(s);
    };
    const ix = Math.floor(x), iy = Math.floor(y), iz = Math.floor(z);
    const fx = x - ix, fy = y - iy, fz = z - iz;
    const mix = THREE.MathUtils.lerp, ease = (t) => t * t * (3 - 2 * t);
    const layer = (k) => mix(mix(hash(ix, iy, iz + k), hash(ix + 1, iy, iz + k), ease(fx)), mix(hash(ix, iy + 1, iz + k), hash(ix + 1, iy + 1, iz + k), ease(fx)), ease(fy));
    return mix(layer(0), layer(1), ease(fz));
}
const BRONZE = 0xab7256, IRON = 0x55595f, CLAY = 0x8c4a33;
function paintLimb(g) {
    const p = g.attributes.position;
    const colour = new Float32Array(p.count * 3), surface = new Float32Array(p.count * 2);
    const bronze = new THREE.Color(BRONZE), iron = new THREE.Color(IRON), clay = new THREE.Color(CLAY), c = new THREE.Color();
    for (let i = 0; i < p.count; i++) {
        const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
        const ragged = y + (noise(x * 4, y * 4, z * 4) - 0.5) * 0.45;
        const up = THREE.MathUtils.smoothstep(ragged, 4.5, 5.15);
        c.copy(iron).lerp(bronze, up);
        // a slightly uneven, forged surface
        c.multiplyScalar(0.86 + 0.28 * noise(x * 3, y * 1.4, z * 3));
        let rough = THREE.MathUtils.lerp(0.31, 0.33, up), metal = THREE.MathUtils.lerp(0.92, 0.95, up);
        if (y < 1.15) {
            const n = noise(x * 5.5 + 9, y * 5.5, z * 5.5) * 0.72 + noise(x * 13, y * 13, z * 13) * 0.28;
            const patch = THREE.MathUtils.smoothstep(n, 0.47, 0.52) * (1 - THREE.MathUtils.smoothstep(y, 0.75, 1.15));
            c.lerp(clay, patch);
            rough = THREE.MathUtils.lerp(rough, 0.85, patch);
            metal = THREE.MathUtils.lerp(metal, 0.05, patch);
        }
        c.toArray(colour, i * 3);
        surface.set([rough, metal], i * 2);
    }
    g.setAttribute('color', new THREE.BufferAttribute(colour, 3));
    g.setAttribute('surface', new THREE.BufferAttribute(surface, 2));
}
/** One material for the legs, with shine and metalness stored per vertex. */
function limbMaterial() {
    const m = new THREE.MeshStandardMaterial({ vertexColors: true });
    m.onBeforeCompile = s => {
        s.vertexShader = 'attribute vec2 surface;\nvarying vec2 vSurface;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvSurface = surface;');
        s.fragmentShader = 'varying vec2 vSurface;\n' + s.fragmentShader
            .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = vSurface.x;')
            .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vSurface.y;');
    };
    return m;
}
/* ───────── the golden head's ornaments ───────── */
function crown(b, gold) {
    const y0 = 14.9, y1 = 16.24, r0 = 0.9, r1 = 0.95;
    b.lathe([[r0 - 0.08, y0], [r0, y0], [r1, y1], [r1 - 0.1, y1], [0.05, y1 - 0.05]], gold, 0, 0, 0, 48);
    for (const [y, r, t] of [[y0 + 0.02, r0, 0.065], [y0 + 0.13, r0, 0.028], [y1 - 0.02, r1, 0.05], [y1 - 0.13, r1, 0.022]])
        b.torus(r + 0.012, t, gold, [0, y, 0], [Math.PI / 2, 0, 0], 56);
    for (let row = 0; row < 3; row++)
        for (let i = 0; i < 16; i++) {
            const a = ((i + 0.5) / 16) * Math.PI * 2, y = y0 + 0.33 + row * 0.33, r = THREE.MathUtils.lerp(r0, r1, (y - y0) / (y1 - y0));
            b.at([Math.sin(a) * r, y, Math.cos(a) * r], [0, a, 0], [1, 1, 1], () => {
                b.cyl(0.125, 0.14, 0.035, gold, 0, 0, 0.012, 16, [Math.PI / 2, 0, 0]);
                for (let k = 0; k < 8; k++) {
                    const t = (k / 8) * Math.PI * 2;
                    b.ball(0.042, gold, Math.cos(t) * 0.076, Math.sin(t) * 0.076, 0.036, [1, 1, 0.6], 7);
                }
                b.ball(0.038, gold, 0, 0, 0.042, [1, 1, 0.8], 8);
            });
        }
    const feather = extrude(leafShape(0.66, 0.23), 0.035, 0.012);
    feather.computeBoundingBox();
    const fb = feather.boundingBox;
    // stand the leaf upright with its stalk at the origin
    if (fb.max.x - fb.min.x > fb.max.y - fb.min.y)
        feather.rotateZ(Math.PI / 2);
    feather.computeBoundingBox();
    feather.translate(-(feather.boundingBox.min.x + feather.boundingBox.max.x) / 2, -feather.boundingBox.min.y, -0.02);
    for (let i = 0; i < 24; i++) {
        const a = (i / 24) * Math.PI * 2;
        b.at([Math.sin(a) * 0.9, y1 - 0.01, Math.cos(a) * 0.9], [0, a, 0], [1, 1, 1], () => {
            b.add(feather.clone(), gold);
            b.rod([0, 0.02, 0.04], [0, 0.6, 0.04], 0.016, gold, 6, 0.006);
            for (let k = 0; k < 5; k++)
                for (const s of [-1, 1])
                    b.rod([0, 0.1 + k * 0.095, 0.036], [s * 0.085, 0.17 + k * 0.095, 0.028], 0.008, gold, 5);
        });
    }
    feather.dispose();
}
function hairAndBeard(b, gold, curls) {
    const rnd = seeded(11);
    // braided band along the forehead, under the crown
    for (let i = -17; i <= 17; i++) {
        const a = i * 0.098, y = 14.83 - 0.2 * (Math.abs(a) / 1.67) ** 3;
        b.add(new THREE.SphereGeometry(0.085, 10, 7), gold, [0.03 + Math.sin(a) * 0.73, y, 0.17 + Math.cos(a) * 0.79 - 0.15 * Math.max(0, 0.3 - Math.abs(a))], [0, a, 0.6], [1.15, 0.55, 0.7]);
    }
    // rows of curls over the jaw
    for (let i = 0; i < curls.length; i += 3) {
        const x = curls[i], y = curls[i + 1], z = curls[i + 2], a = Math.atan2(x - 0.03, z - 0.15);
        b.at([x, y, z], [0, a, rnd() * 6], [1, 1, 1], () => {
            b.torus(0.042, 0.027, gold, [0, 0, 0.012], [0, 0, 0], 9);
            b.ball(0.026, gold, 0, 0, 0.028, [1, 1, 1], 6);
        });
    }
    // moustache, with curled ends
    for (const s of [-1, 1]) {
        for (let k = 0; k < 3; k++) {
            const x = (v) => 0.03 + s * v;
            b.tube([[x(0.02), 13.86 - k * 0.028, 1.1 - k * 0.008], [x(0.2), 13.84 - k * 0.035, 1.07], [x(0.34), 13.72 - k * 0.035, 0.96], [x(0.42), 13.66 - k * 0.02, 0.87]], 0.024, gold, 16, 6);
        }
        b.torus(0.052, 0.026, gold, [0.03 + s * 0.44, 13.62, 0.86], [0, s * 0.5, 0], 12);
    }
    for (let i = 0; i < 34; i++)
        b.ball(0.045, gold, 0.03 + (rnd() - 0.5) * 0.44, 13.52 - rnd() * 0.13, 0.95 + rnd() * 0.04, [1, 1, 1], 7);
    // the long plaited block below the chin: four tiers of braids between knotted bands
    const front = (x, y) => 0.99 + (13.45 - y) * 0.17 - x * x * 0.55;
    const half = (y) => 0.6 - (13.45 - y) * 0.09;
    b.sheet((u, v) => {
        const y = 13.55 - v * 1.1, x = (u - 0.5) * 2 * half(y);
        return [0.03 + x, y, front(x, y) - 0.08];
    }, gold, 14, 8);
    b.sheet((u, v) => {
        const y = 13.55 - v * 1.1, x = (u - 0.5) * 2 * half(y) * (u === 0 || u === 1 ? 1 : 0.99);
        return [0.03 + x, y, front(x, y) - 0.1 - Math.sin(u * Math.PI) * 0.3];
    }, gold, 14, 8);
    const tiers = [[13.43, 13.22], [13.15, 12.92], [12.85, 12.64], [12.57, 12.45]];
    for (const [top, bottom] of tiers) {
        for (let i = 0; i < 13; i++) {
            const u = (i + 0.5) / 13 - 0.5;
            const a = [0.03 + u * 2 * half(top), top, front(u * 2 * half(top), top) - 0.015];
            const c = [0.03 + u * 2 * half(bottom), bottom, front(u * 2 * half(bottom), bottom) - 0.015];
            b.rod(a, c, 0.043, gold, 7);
            b.ball(0.043, gold, ...a, [1, 1, 1], 7);
            b.ball(0.048, gold, ...c, [1, 1.2, 1], 8);
        }
        const y = bottom - 0.045;
        for (let i = 0; i < 15; i++) {
            const x = ((i + 0.5) / 15 - 0.5) * 2 * half(y);
            b.add(new THREE.SphereGeometry(0.052, 8, 6), gold, [0.03 + x, y, front(x, y)], [0, 0, 0.55], [1.1, 0.65, 0.8]);
        }
    }
}
/** Long hair falling behind the ears into bunches of curls on the shoulders. */
function locks(b, gold) {
    const rnd = seeded(5);
    for (const [s, cx, spread] of [[-1, -1.17, 0.42], [1, 0.86, 0.26]]) {
        for (let i = 0; i < 9; i++) {
            const t = i / 8;
            b.tube([[s * (0.55 + t * 0.08), 14.55 - t * 0.2, 0.25 - t * 0.65], [s * 0.82, 14.05, 0.1 - t * 0.55], [cx + (t - 0.5) * spread, 13.55, 0.22 - t * 0.6]], 0.062, gold, 16, 7);
        }
        for (let i = 0; i < 46; i++) {
            const u = rnd() * Math.PI * 2, v = Math.sqrt(rnd());
            const x = cx + Math.cos(u) * v * spread * 0.78, y = 13.36 + Math.sin(u) * v * 0.26, z = 0.12 - rnd() * 0.45 + (1 - v) * 0.16;
            b.torus(0.062, 0.042, gold, [x, y, z], [rnd() - 0.5, rnd() - 0.5, rnd() * 6], 9);
        }
    }
    for (let i = 0; i < 13; i++) {
        const t = i / 12 - 0.5;
        b.tube([[t * 1.1, 14.7, -0.55], [t * 1.35, 14.0, -0.66], [t * 1.3, 13.4, -0.55]], 0.085, gold, 12, 7);
    }
}
/* ───────── belt and pleated kilt ───────── */
function belt(b, bronze) {
    const at = (a, lift, out) => {
        const dip = 0.42 * Math.max(0, Math.cos(a)) ** 2;
        return [Math.sin(a) * (1.43 + out), 8.93 - dip + lift, Math.cos(a) * (0.92 + out)];
    };
    b.sheet((u, v) => {
        const a = u * Math.PI * 2;
        return at(a, 0.27 - v * 0.55, v * 0.03);
    }, bronze, 72, 4);
    for (const [lift, r, out] of [[0.27, 0.085, 0.01], [0.13, 0.03, 0.02], [-0.28, 0.08, 0.05], [-0.15, 0.028, 0.035]]) {
        const points = Array.from({ length: 49 }, (_, i) => at((i / 48) * Math.PI * 2, lift, out));
        b.tube(points, r, bronze, 96, 8);
    }
}
function kilt(b, bronze) {
    const pleats = 20;
    b.sheet((u, v) => {
        const a = u * Math.PI * 2, t = (u * pleats + 0.5) % 1;
        // each pleat swells gently and then drops into a narrow groove under its neighbour
        const fold = t < 0.86 ? 0.035 + 0.055 * (t / 0.86) : 0.09 - 0.11 * Math.sin(((t - 0.86) / 0.14) * Math.PI) - ((t - 0.86) / 0.14) * 0.055;
        const flare = 1 - (1 - v) ** 1.8;
        const rx = 1.36 + 0.36 * flare, rz = 0.86 + 0.16 * flare;
        const top = 8.72 - 0.42 * Math.max(0, Math.cos(a)) ** 2;
        const bottom = 5.6 + (t < 0.86 ? 0 : 0.035);
        return [Math.sin(a) * (rx + fold * (0.5 + flare)), THREE.MathUtils.lerp(top, bottom, v), Math.cos(a) * (rz + fold * (0.5 + flare))];
    }, bronze, pleats * 14, 12);
}
export function createStatue(data) {
    const gold = std(0xd6b76e, 0.33, 1);
    const silver = std(0xd2d5da, 0.25, 1);
    const bronze = std(BRONZE, 0.33, 0.95, { side: THREE.DoubleSide });
    const limbs = limbMaterial();
    const stone = std(0xb9b9b6, 0.9, 0);
    const group = new THREE.Group();
    const parts = {};
    for (const id of ['gold', 'silver', 'bronze', 'iron', 'clay']) {
        parts[id] = new THREE.Group();
        parts[id].userData.part = id;
        group.add(parts[id]);
    }
    const solid = (part, g, m) => {
        const mesh = new THREE.Mesh(g, m);
        mesh.castShadow = mesh.receiveShadow = true;
        part.add(mesh);
    };
    // the head is turned a little to one side, as in the picture
    const headTurn = new THREE.Group(), headParts = new THREE.Group();
    headTurn.position.set(-0.05, 0, 0.15);
    headTurn.rotation.y = 0.25;
    headParts.position.set(-0.03, 0, -0.15);
    headTurn.add(headParts);
    parts.gold.add(headTurn);
    solid(headParts, unpack(data.head), gold);
    const b = new Builder();
    hairAndBeard(b, gold, data.curls);
    b.at([0.03, 0, 0.15], [0, 0, 0], [1, 1, 1], () => crown(b, gold));
    b.build(headParts);
    locks(b, gold);
    b.build(parts.gold);
    const torso = unpack(data.torso);
    solid(parts.silver, slice(torso, 10.55, true), silver);
    solid(parts.bronze, slice(torso, 10.55, false), bronze);
    solid(parts.silver, unpack(data.arms), silver);
    belt(b, bronze);
    kilt(b, bronze);
    b.build(parts.bronze);
    for (const d of [data.limbLeft, data.limbRight]) {
        const g = unpack(d);
        paintLimb(g);
        solid(parts.bronze, band(g, 4.8, 99), limbs);
        solid(parts.iron, band(g, 0.95, 4.8), limbs);
        solid(parts.clay, band(g, -99, 0.95), limbs);
    }
    b.lathe([[0, -0.72], [2.68, -0.72], [2.77, -0.63], [2.77, -0.09], [2.68, 0], [0, 0]], stone, 0, 0, 0.25, 72);
    b.build(group);
    return { group, parts };
}
