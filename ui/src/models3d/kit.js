/** Shared geometry helpers. Static parts are merged into one mesh per material to keep draw calls low. */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
export const std = (color, roughness = 0.7, metalness = 0, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });
/** Lambert is much cheaper than Standard, so matte surfaces use it. */
export const matte = (color, extra = {}) => new THREE.MeshLambertMaterial({ color, emissive: new THREE.Color(color).multiplyScalar(0.2), ...extra });
export class Builder {
    parts = new Map();
    stack = [new THREE.Matrix4()];
    /** Apply a transform to everything added inside fn. */
    at(pos, rot, scale, fn) {
        const m = matrix(pos, rot, scale);
        this.stack.push(this.stack[this.stack.length - 1].clone().multiply(m));
        fn();
        this.stack.pop();
    }
    add(geo, mat, pos = [0, 0, 0], rot = [0, 0, 0], scale = [1, 1, 1]) {
        geo.applyMatrix4(this.stack[this.stack.length - 1].clone().multiply(matrix(pos, rot, scale)));
        if (!geo.index)
            geo.setIndex(Array.from({ length: geo.attributes.position.count }, (_, i) => i));
        geo.clearGroups();
        const list = this.parts.get(mat);
        if (list)
            list.push(geo);
        else
            this.parts.set(mat, [geo]);
    }
    box(w, h, d, mat, x, y, z, r = 0.012, rot = [0, 0, 0]) {
        const radius = Math.min(r, w / 3, h / 3, d / 3);
        const geo = radius > 0.006 ? new RoundedBoxGeometry(w, h, d, 1, radius) : new THREE.BoxGeometry(w, h, d);
        this.add(geo, mat, [x, y, z], rot);
    }
    cyl(rt, rb, h, mat, x, y, z, seg = 14, rot = [0, 0, 0]) {
        this.add(new THREE.CylinderGeometry(rt, rb, h, seg), mat, [x, y, z], rot);
    }
    ball(r, mat, x, y, z, scale = [1, 1, 1], seg = 14) {
        this.add(new THREE.SphereGeometry(r, seg, Math.ceil(seg * 0.7)), mat, [x, y, z], [0, 0, 0], scale);
    }
    torus(r, tube, mat, pos, rot = [0, 0, 0], seg = 20, scale = [1, 1, 1]) {
        this.add(new THREE.TorusGeometry(r, tube, 8, seg), mat, pos, rot, scale);
    }
    lathe(profile, mat, x = 0, y = 0, z = 0, seg = 28) {
        this.add(new THREE.LatheGeometry(profile.map(([a, b]) => new THREE.Vector2(a, b)), seg), mat, [x, y, z]);
    }
    rod(a, b, r, mat, seg = 10, r2 = r) {
        const va = new THREE.Vector3(...a), d = new THREE.Vector3(...b).sub(va);
        const geo = new THREE.CylinderGeometry(r2, r, d.length(), seg);
        const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
        geo.applyQuaternion(q);
        va.addScaledVector(d, 0.5);
        this.add(geo, mat, [va.x, va.y, va.z]);
    }
    tube(points, r, mat, seg = 24, radial = 8) {
        const curve = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)));
        this.add(new THREE.TubeGeometry(curve, seg, r, radial), mat);
    }
    /** Parametric surface: f(u, v) gives a point, u and v in 0..1. */
    sheet(f, mat, nu = 20, nv = 14) {
        const geo = new THREE.PlaneGeometry(1, 1, nu, nv);
        const p = geo.attributes.position, uv = geo.attributes.uv;
        for (let i = 0; i < p.count; i++)
            p.setXYZ(i, ...f(uv.getX(i), 1 - uv.getY(i)));
        geo.computeVertexNormals();
        this.add(geo, mat);
    }
    /** Curved horn standing at (x, y, z), bending outward from the centre. */
    horn(x, y, z, s, mat) {
        const g = new THREE.CylinderGeometry(0.014 * s, 0.085 * s, 0.3 * s, 10, 8);
        g.translate(0, 0.15 * s, 0);
        const p = g.attributes.position, dx = Math.sign(x), dz = Math.sign(z);
        for (let i = 0; i < p.count; i++) {
            const t = p.getY(i) / (0.3 * s), bend = t * t * 0.08 * s;
            p.setX(i, p.getX(i) + dx * bend);
            p.setZ(i, p.getZ(i) + dz * bend);
        }
        g.computeVertexNormals();
        this.add(g, mat, [x, y, z]);
    }
    /** Merge everything into the target group. */
    build(target, shadows = true) {
        for (const [mat, list] of this.parts) {
            const merged = mergeGeometries(list);
            list.forEach(g => g.dispose());
            const mesh = new THREE.Mesh(merged, mat);
            mesh.castShadow = shadows;
            mesh.receiveShadow = true;
            target.add(mesh);
        }
        this.parts.clear();
        return target;
    }
}
function matrix(pos, rot, scale) {
    return new THREE.Matrix4().compose(new THREE.Vector3(...pos), new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)), new THREE.Vector3(...scale));
}
export function canvasTexture(w, h, draw) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    draw(c.getContext('2d'));
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
}
/** Repeatable pseudo-random numbers, so the model is the same every time. */
export function seeded(seed = 7) {
    return () => (seed = (seed * 16807) % 2147483647) / 2147483647;
}
export function disposeTree(root) {
    const mats = new Set();
    root.traverse(o => {
        const m = o;
        m.geometry?.dispose();
        if (m.material)
            (Array.isArray(m.material) ? m.material : [m.material]).forEach(x => mats.add(x));
    });
    mats.forEach(m => {
        m.map?.dispose();
        m.dispose();
    });
}
