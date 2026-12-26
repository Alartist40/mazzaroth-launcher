/** The statue exhibit: its own scene and camera, and a close-up with a description for each metal. */
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { createStatue } from './model.js';
/** Quotations are from the King James Version, where "brass" means bronze. */
export const PARTS = {
    gold: {
        chip: 'Head of gold', title: 'Head of fine gold', verse: 'Daniel 2:37–38: "Thou art this head of gold."',
        text: 'Daniel names this one himself: Nebuchadnezzar and the kingdom of Babylon. Power and splendour were given to him by God.',
        at: [-0.1, 14.7, 0.2], size: [3.4, 4.9], elev: 2, az: 6,
    },
    silver: {
        chip: 'Chest and arms of silver', title: 'Chest and arms of silver', verse: 'Daniel 2:39: "after thee shall arise another kingdom inferior to thee"',
        text: 'A second kingdom after Babylon, of lesser worth. It is traditionally read as Medo-Persia, which took Babylon (compare Daniel 5:28).',
        at: [0, 11.6, 0.2], size: [6, 3.8], elev: 4, az: 10,
    },
    bronze: {
        chip: 'Belly and thighs of bronze', title: 'Belly and thighs of bronze', verse: 'Daniel 2:39: "another third kingdom of brass, which shall bear rule over all the earth."',
        text: 'A third kingdom with a very wide rule. It is traditionally read as Greece under Alexander the Great (compare Daniel 8:21).',
        at: [0, 7.6, 0], size: [4.4, 6], elev: 3, az: 14,
    },
    iron: {
        chip: 'Legs of iron', title: 'Legs of iron', verse: 'Daniel 2:40: "the fourth kingdom shall be strong as iron"',
        text: 'A fourth kingdom that breaks and crushes what is before it. It is traditionally read as Rome.',
        at: [0, 3, 0], size: [4, 4.6], elev: 6, az: 20,
    },
    clay: {
        chip: 'Feet of iron and clay', title: 'Feet, part iron and part clay', verse: 'Daniel 2:42: "the kingdom shall be partly strong, and partly broken."',
        text: 'A divided kingdom: iron and clay are mixed but do not hold together (2:41–43). Many read it as the nations that followed Rome.',
        at: [0.05, 0.45, 0.5], size: [3.8, 2.2], elev: 24, az: 12,
    },
};
const INTRO = 'King Nebuchadnezzar dreamed of a great image, and Daniel explained it (Daniel 2:31–45). A stone "cut out without hands" then strikes the feet, and God\'s kingdom stands for ever. Tap a part to look closer.';
export async function createStatueView(canvas, light, onSelect, instantMotion) {
    const response = await fetch('/resources/3d/statue-mesh.json');
    if (!response.ok)
        throw new Error(`statue mesh: ${response.status}`);
    const statue = createStatue((await response.json()));
    const scene = new THREE.Scene();
    light(scene);
    scene.add(statue.group);
    // two soft strips of light from the sides, so the dark iron shows its shape
    for (const [x, z, strength] of [[-14, 3, 0.7], [15, -6, 0.9]]) {
        const side = new THREE.DirectionalLight(0xeef2ff, strength);
        side.position.set(x, 8, z);
        scene.add(side);
    }
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({ opacity: 0.07 }));
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.73;
    floor.receiveShadow = true;
    scene.add(floor);
    const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 400);
    const controls = new OrbitControls(camera, canvas);
    Object.assign(controls, { enableDamping: true, enablePan: false, maxPolarAngle: 1.62, minDistance: 4, maxDistance: 90, autoRotateSpeed: 1.4, enabled: false });
    let current = null, width = 1, height = 1;
    let tween = null;
    canvas.addEventListener('pointerdown', () => (tween = null));
    function select(id, instant = false) {
        current = id;
        const info = id ? PARTS[id] : null;
        onSelect(id, info ?? { title: "Daniel's statue", verse: '', text: INTRO });
        const at = info?.at ?? [0, 7.9, 0], [w, h] = info?.size ?? [6.4, 17.6];
        const elev = THREE.MathUtils.degToRad(info?.elev ?? 2), az = THREE.MathUtils.degToRad(info?.az ?? 0);
        // leave room for the text: at the right on wide screens, at the bottom on tall ones
        const wide = width > 700 && width > height;
        const panel = wide ? 0 : (document.getElementById('story')?.offsetHeight ?? 260) + 10;
        const freeW = wide ? width - 360 : width, freeH = height - (wide ? 90 : panel + 56);
        const half = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
        const dist = Math.max((h / 2 / half) * (height / Math.max(freeH, 200)), (w / 2 / half / camera.aspect) * (width / Math.max(freeW, 200))) * 1.04 + 1;
        camera.setViewOffset(width, height, wide ? 165 : 0, wide ? -35 : (panel - 56) / 2, width, height);
        const target = new THREE.Vector3(...at);
        const position = target.clone().add(new THREE.Vector3(Math.sin(az) * Math.cos(elev), Math.sin(elev), Math.cos(az) * Math.cos(elev)).multiplyScalar(dist));
        if (instant || instantMotion) {
            controls.target.copy(target);
            camera.position.copy(position);
            controls.update();
            tween = null;
        }
        else {
            tween = {
                from: new THREE.Spherical().setFromVector3(camera.position.clone().sub(controls.target)),
                to: new THREE.Spherical().setFromVector3(position.clone().sub(target)),
                a: controls.target.clone(), b: target, t0: performance.now(),
            };
        }
    }
    return {
        scene, camera, controls, select,
        group: statue.group,
        selected: () => current,
        pick(ray) {
            for (const hit of ray.intersectObject(statue.group, true)) {
                let o = hit.object;
                while (o && o.userData.part === undefined)
                    o = o.parent;
                return o?.userData.part ?? null;
            }
            return null;
        },
        resize(w, h) {
            width = w;
            height = h;
            camera.aspect = w / h;
            camera.updateProjectionMatrix();
        },
        update(ms) {
            if (tween) {
                const k = Math.min(1, (ms - tween.t0) / 900), e = k * k * (3 - 2 * k), { from, to } = tween;
                const turn = THREE.MathUtils.euclideanModulo(to.theta - from.theta + Math.PI, Math.PI * 2) - Math.PI;
                const s = new THREE.Spherical(THREE.MathUtils.lerp(from.radius, to.radius, e), THREE.MathUtils.lerp(from.phi, to.phi, e), from.theta + turn * e);
                controls.target.lerpVectors(tween.a, tween.b, e);
                camera.position.setFromSpherical(s).add(controls.target);
                if (k === 1)
                    tween = null;
            }
            controls.update();
        },
    };
}
