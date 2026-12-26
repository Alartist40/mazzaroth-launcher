/** Public entry point for using the models inside another TypeScript program. */
export { createTabernacle, sectionAt } from './tabernacle.js';
export { disposeTree } from './kit.js';
/** Each detailed model is downloaded and built only when first asked for. */
export const loadDetail = {
    table: () => import('./detail/table.js').then(m => m.create()),
    incense: () => import('./detail/incense.js').then(m => m.create()),
    altar: () => import('./detail/altar.js').then(m => m.create()),
    laver: () => import('./detail/laver.js').then(m => m.create()),
    menorah: () => import('./detail/menorah.js').then(m => m.create()),
    ark: () => import('./detail/ark.js').then(m => m.create()),
};
