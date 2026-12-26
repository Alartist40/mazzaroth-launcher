import * as THREE from 'three';
import { Builder, std } from '../kit.js';
export const gold = () => std(0xd8ac5c, 0.34, 0.82);
export const goldSatin = () => std(0xc99a4b, 0.48, 0.75);
export const bronze = () => std(0xb8784a, 0.36, 0.8);
export function part(parent, label, make) {
    const g = new THREE.Group();
    g.userData.label = label;
    const b = new Builder();
    make(b, g);
    b.build(g);
    parent.add(g);
    return g;
}
/** A carrying pole with rounded ends, running along x or z. */
export function pole(b, m, axis, from, to, y, other, r) {
    const at = (s) => (axis === 'x' ? [s, y, other] : [other, y, s]);
    b.rod(at(from), at(to), r, m, 20);
    for (const s of [from, to])
        b.ball(r * 1.04, m, ...at(s), axis === 'x' ? [0.5, 1, 1] : [1, 1, 0.5], 18);
}
/** Flat shape extruded with a small bevel: leaves, feathers, crests. */
export function extrude(shape, depth, bevel) {
    const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, curveSegments: 8 });
    g.translate(0, 0, -depth / 2);
    return g;
}
export function leafShape(length, width) {
    const s = new THREE.Shape();
    s.moveTo(0, 0);
    s.bezierCurveTo(length * 0.25, width * 0.62, length * 0.75, width * 0.55, length, 0);
    s.bezierCurveTo(length * 0.75, -width * 0.55, length * 0.25, -width * 0.62, 0, 0);
    return s;
}
