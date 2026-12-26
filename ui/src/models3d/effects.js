/** Flames, incense smoke, water, soft shadows and the descending column of fire. */
import * as THREE from 'three';
import { canvasTexture, seeded } from './kit.js';
function dot(inner, mid) {
    return canvasTexture(64, 64, g => {
        const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
        r.addColorStop(0, inner);
        r.addColorStop(0.55, mid);
        r.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = r;
        g.fillRect(0, 0, 64, 64);
    });
}
export function contactShadow(parent, w, d, x = 0, z = 0, opacity = 0.5) {
    const tex = canvasTexture(64, 64, g => {
        const r = g.createRadialGradient(32, 32, 4, 32, 32, 32);
        r.addColorStop(0, 'rgba(60,48,36,.55)');
        r.addColorStop(0.6, 'rgba(60,48,36,.22)');
        r.addColorStop(1, 'rgba(60,48,36,0)');
        g.fillStyle = r;
        g.fillRect(0, 0, 64, 64);
    });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity, depthWrite: false }));
    m.rotation.x = -Math.PI / 2;
    m.position.set(x, 0.006, z);
    m.raycast = () => { };
    parent.add(m);
}
export function glow(parent, color, size, pos, opacity = 0.5) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: dot('rgba(255,255,255,1)', 'rgba(255,255,255,.35)'), color, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending }));
    s.position.set(...pos);
    s.scale.setScalar(size);
    s.raycast = () => { };
    parent.add(s);
}
/** Layered teardrop flame. */
export function flame(parent, pos, height, radius, tongues = 3) {
    const group = new THREE.Group();
    group.position.set(...pos);
    const layers = [
        [0, 0, 1, 1, 0xffa22a, 0.75], [-0.6, 0.2, 0.66, 0.55, 0xff8414, 0.7], [0.6, -0.15, 0.72, 0.55, 0xffab2c, 0.7],
        [0, 0.15, 0.68, 0.72, 0xffd850, 0.92], [0, 0.3, 0.4, 0.5, 0xfffad0, 1],
    ];
    const used = tongues >= 3 ? layers : [layers[0], layers[3], layers[4]];
    used.forEach(([x, z, h, r, color, opacity], i) => {
        const pts = Array.from({ length: 15 }, (_, k) => {
            const t = k / 14;
            return new THREE.Vector2(radius * r * Math.sin(Math.PI * Math.pow(t, 0.62)) * (1 - t * 0.12) + 0.001, height * h * t);
        });
        const geo = new THREE.LatheGeometry(pts, 14);
        const p = geo.attributes.position;
        for (let k = 0; k < p.count; k++) {
            const t = p.getY(k) / (height * h);
            p.setX(k, p.getX(k) + Math.sin(t * 5 + i * 2) * radius * 0.28 * t);
        }
        const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false }));
        m.position.set(x * radius, 0, z * radius);
        m.renderOrder = i + 1;
        group.add(m);
    });
    parent.add(group);
    const phase = pos[0] * 9 + pos[2] * 5;
    return t => group.children.forEach((f, i) => {
        f.scale.y = 1 + 0.09 * Math.sin(t * 7 + i * 2.1 + phase) + 0.05 * Math.sin(t * 13 + i);
        f.scale.x = f.scale.z = 1 + 0.04 * Math.sin(t * 9 + i + phase);
    });
}
export function smoke(parent, pos, height, size) {
    const tex = dot('rgba(255,255,255,.95)', 'rgba(235,233,230,.55)');
    const puffs = Array.from({ length: 14 }, () => {
        const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color: 0xd9d7d4, transparent: true, depthWrite: false }));
        s.raycast = () => { };
        parent.add(s);
        return s;
    });
    return t => puffs.forEach((s, i) => {
        const k = (i / puffs.length + t * 0.16) % 1;
        s.position.set(pos[0] + Math.sin(k * 9 - t * 1.3) * size * 0.9 * k, pos[1] + k * height, pos[2] + Math.cos(k * 7 - t) * size * 0.4 * k);
        s.scale.setScalar(size * (0.6 + k * 1.6));
        s.material.opacity = 0.75 * Math.sin(Math.PI * Math.min(1, k * 1.05));
    });
}
export function water(parent, radius, y, material, segments = 40) {
    const geo = new THREE.RingGeometry(0.001, radius, segments, Math.ceil(segments / 4));
    geo.rotateX(-Math.PI / 2);
    const mesh = new THREE.Mesh(geo, material);
    mesh.position.y = y;
    mesh.receiveShadow = true;
    parent.add(mesh);
    const p = geo.attributes.position;
    return t => {
        for (let i = 0; i < p.count; i++) {
            const x = p.getX(i), z = p.getZ(i), r = Math.hypot(x, z) / radius;
            p.setY(i, radius * (0.014 * Math.sin(r * 18 - t * 2.5) * (1 - r) + 0.007 * Math.sin((x * 9) / radius + (z * 6) / radius + t)));
        }
        p.needsUpdate = true;
        geo.computeVertexNormals();
    };
}
/* ───────── column of fire ───────── */
function noiseTexture() {
    const size = 128, rnd = seeded(99), data = new Uint8Array(size * size * 4);
    for (let channel = 0; channel < 2; channel++) {
        const sum = new Float32Array(size * size);
        let amp = 0.5;
        for (const cells of [4, 8, 16, 32]) {
            const grid = Array.from({ length: cells * cells }, rnd);
            const g = (x, y) => grid[(y % cells) * cells + (x % cells)];
            for (let y = 0; y < size; y++)
                for (let x = 0; x < size; x++) {
                    const fx = (x / size) * cells, fy = (y / size) * cells, ix = Math.floor(fx), iy = Math.floor(fy);
                    const sx = THREE.MathUtils.smoothstep(fx - ix, 0, 1), sy = THREE.MathUtils.smoothstep(fy - iy, 0, 1);
                    sum[y * size + x] += amp * THREE.MathUtils.lerp(THREE.MathUtils.lerp(g(ix, iy), g(ix + 1, iy), sx), THREE.MathUtils.lerp(g(ix, iy + 1), g(ix + 1, iy + 1), sx), sy);
                }
            amp *= 0.55;
        }
        sum.forEach((v, i) => (data[i * 4 + channel] = Math.min(255, v * 255)));
    }
    const t = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.magFilter = THREE.LinearFilter;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.generateMipmaps = true;
    t.needsUpdate = true;
    return t;
}
/** A spiralling pillar of fire that narrows to a point at `tip`. Two texture reads per pixel. */
export function fireColumn(tip, height, topRadius) {
    const uniforms = { time: { value: 0 }, fade: { value: 1 }, noise: { value: noiseTexture() } };
    const material = (ribbon) => new THREE.ShaderMaterial({
        uniforms,
        transparent: true, depthWrite: false, side: THREE.DoubleSide,
        defines: ribbon ? { RIBBON: 1 } : {},
        vertexShader: `
      uniform float time; varying vec2 vUv; varying vec3 vN; varying vec3 vV;
      void main(){
        vUv=uv; vec3 p=position;
        p.x+=sin(uv.y*13.0-time*3.1)*0.28*uv.y; p.z+=cos(uv.y*11.0-time*2.6)*0.28*uv.y;
        vec4 mv=modelViewMatrix*vec4(p,1.0); vN=normalMatrix*normal; vV=-mv.xyz;
        gl_Position=projectionMatrix*mv;
      }`,
        fragmentShader: `
      uniform float time; uniform float fade; uniform sampler2D noise; varying vec2 vUv; varying vec3 vN; varying vec3 vV;
      void main(){
        float a=texture2D(noise,vec2(vUv.x*2.0-vUv.y*1.7+time*0.05, vUv.y*1.6-time*0.32)).r;
        float b=texture2D(noise,vec2(vUv.x*3.0-vUv.y*3.0, vUv.y*3.2-time*0.7)).g;
        float d=a*0.62+b*0.38;
        #ifdef RIBBON
          float edge=1.0-abs(vUv.x*2.0-1.0);
          float alpha=smoothstep(0.33,0.6,d)*smoothstep(0.0,0.75,edge);
        #else
          float edge=abs(dot(normalize(vN),normalize(vV)));
          float alpha=smoothstep(0.37,0.58,d)*smoothstep(0.05,0.7,edge);
        #endif
        alpha*=smoothstep(0.0,0.07,vUv.y)*(1.0-smoothstep(0.82,1.0,vUv.y))*fade;
        if(alpha<0.02) discard;
        vec3 col=mix(vec3(0.98,0.45,0.13),vec3(1.0,0.74,0.22),smoothstep(0.44,0.58,d));
        col=mix(col,vec3(1.0,0.95,0.68),smoothstep(0.54,0.7,d));
        gl_FragColor=vec4(col,alpha);
      }`,
    });
    const radius = (v) => 0.08 + topRadius * Math.pow(v, 0.95) * (1 + 0.16 * Math.sin(v * 17));
    const surface = (f, nu, nv) => {
        const g = new THREE.PlaneGeometry(1, 1, nu, nv), p = g.attributes.position, uv = g.attributes.uv;
        for (let i = 0; i < p.count; i++)
            p.setXYZ(i, ...f(uv.getX(i), uv.getY(i)));
        g.computeVertexNormals();
        return g;
    };
    const object = new THREE.Group();
    object.position.set(...tip);
    const point = (angle, v, k) => {
        const r = radius(v) * k;
        return [Math.cos(angle) * r + Math.sin(v * 8) * 0.35 * v, v * height, Math.sin(angle) * r + Math.cos(v * 8) * 0.35 * v];
    };
    [0.25, 0.55, 0.85].forEach((k, i) => object.add(new THREE.Mesh(surface((u, v) => point(u * Math.PI * 2 + v * 3 + i, v, k), 32, 40), material(false))));
    const ribbon = material(true);
    for (let n = 0; n < 4; n++) {
        object.add(new THREE.Mesh(surface((u, v) => point((n * Math.PI) / 2 + v * 11 + (u - 0.5) * 1.5, v, 0.92 + 0.12 * (n % 2)), 6, 64), ribbon));
    }
    object.children.forEach(c => { c.renderOrder = 20; c.raycast = () => { }; });
    return {
        object,
        update: t => { uniforms.time.value = t; object.rotation.y = t * 0.35; },
        setOpacity: v => { uniforms.fade.value = v; object.visible = v > 0.01; },
    };
}
