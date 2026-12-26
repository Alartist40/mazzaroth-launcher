import * as THREE from 'three';
import { std } from '../kit.js';
import { water } from '../effects.js';
import { bronze, part } from './common.js';
export function create() {
    const group = new THREE.Group(), m = bronze();
    m.side = THREE.DoubleSide;
    part(group, 'Basin of bronze', b => {
        b.lathe([[0.001, 0.78], [0.18, 0.78], [0.42, 0.85], [0.66, 0.99], [0.84, 1.18], [0.95, 1.4], [0.99, 1.6], [1.0, 1.66], [1.045, 1.69], [1.055, 1.76], [1.03, 1.81], [0.96, 1.815], [0.93, 1.78], [0.91, 1.68], [0.87, 1.48], [0.76, 1.27], [0.57, 1.1], [0.3, 0.99], [0.001, 0.96]], m, 0, 0, 0, 72);
        b.torus(0.998, 0.014, m, [0, 1.65, 0], [Math.PI / 2, 0, 0], 72);
    });
    part(group, 'Its bronze stand (Exodus 30:18)', b => {
        b.lathe([[0.001, 0], [0.56, 0], [0.585, 0.03], [0.585, 0.1], [0.55, 0.13], [0.55, 0.15], [0.51, 0.18], [0.45, 0.2], [0.43, 0.26], [0.35, 0.3], [0.33, 0.33], [0.25, 0.36], [0.22, 0.42], [0.24, 0.47], [0.21, 0.5], [0.2, 0.55], [0.265, 0.58], [0.275, 0.62], [0.25, 0.65], [0.2, 0.67], [0.19, 0.73], [0.24, 0.76], [0.2, 0.8], [0.001, 0.8]], m, 0, 0, 0, 72);
        for (const [r, y] of [[0.575, 0.11], [0.47, 0.19], [0.27, 0.6], [0.215, 0.51]])
            b.torus(r, 0.016, m, [0, y, 0], [Math.PI / 2, 0, 0], 64);
    });
    const holder = new THREE.Group();
    holder.userData.label = 'Water for washing hands and feet';
    group.add(holder);
    const surface = std(0xa9c4cc, 0.06, 0.75, { envMapIntensity: 1.6 });
    const ripple = water(holder, 0.9, 1.65, surface, 72);
    return { group, title: 'Bronze Laver', note: 'Exodus 30:17–21. The priests washed here before serving.', view: [0.4, 0.85, 1.8], update: ripple };
}
