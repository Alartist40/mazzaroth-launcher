import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { useSuite } from '../context/SuiteContext';
import { playClick } from '../utils/sfx';
import { createTabernacle, disposeTree, loadDetail, sectionAt } from '../models3d/index.js';
import { PARTS as STATUE_PARTS } from '../models3d/statue/view.js';

export type Biblical3DExhibit = 'tabernacle' | 'statue';
export type TabernacleSectionView = 'whole' | 'court' | 'holy' | 'most' | 'top';
export type SacredDetailId = 'altar' | 'laver' | 'menorah' | 'table' | 'incense' | 'ark';
export type StatuePartId = 'gold' | 'silver' | 'bronze' | 'iron' | 'clay' | null;

const TABERNACLE_OBJECTS: [SacredDetailId, string, TabernacleSectionView][] = [
  ['altar', 'Bronze Altar', 'court'],
  ['laver', 'Bronze Laver', 'court'],
  ['menorah', 'Golden Lampstand', 'holy'],
  ['table', 'Table of Showbread', 'holy'],
  ['incense', 'Altar of Incense', 'holy'],
  ['ark', 'Ark of the Covenant', 'most'],
];

const SECTIONS: Record<'court' | 'holy' | 'most', { at: [number, number, number]; radius: number; elev: number; az: number; hint: string }> = {
  court: { at: [0, 0.4, 4.3], radius: 7.2, elev: 40, az: 24, hint: 'Outer Courtyard (Exod 27): Eastern Gate, Bronze Altar of Burnt Offering & Bronze Laver.' },
  holy: { at: [0, 0.8, -3.6], radius: 4.1, elev: 58, az: 10, hint: 'Holy Place (Exod 25–30): Seven-Branched Lampstand, Table of Showbread & Golden Incense Altar.' },
  most: { at: [0, 0.7, -7.5], radius: 1.7, elev: 55, az: 14, hint: 'Most Holy Place (Exod 25:10–22): Ark of the Covenant & Mercy Seat (veil shown translucent).' },
};

const REF = {
  pos: new THREE.Vector3(58.57, 56.83, 98.4),
  dir: new THREE.Vector3(-0.46353, -0.43837, -0.77004),
  up: new THREE.Vector3(-0.27845, 0.89708, -0.34308),
  f: 10655,
};

interface Props {
  initialExhibit?: Biblical3DExhibit;
  initialDetail?: SacredDetailId | null;
  initialStatuePart?: StatuePartId;
}

const Tabernacle3DExplorer: React.FC<Props> = ({
  initialExhibit = 'tabernacle',
  initialDetail = null,
  initialStatuePart = null,
}) => {
  const { theme, lang, powerMode } = useSuite();
  const isCream = theme === 'cream';

  const stageRef = useRef<HTMLDivElement | null>(null);
  const apiRef = useRef<{
    go: (v: TabernacleSectionView, instant?: boolean) => void;
    openDetail: (id: SacredDetailId) => Promise<void>;
    closeDetail: () => void;
    showExhibit: (ex: Biblical3DExhibit) => Promise<void>;
    selectStatuePart: (part: StatuePartId) => void;
    setSpin: (on: boolean) => void;
    setLowPower: (on: boolean) => void;
  } | null>(null);

  const [exhibit, setExhibit] = useState<Biblical3DExhibit>(initialExhibit);
  const [section, setSection] = useState<TabernacleSectionView>('whole');
  const [detailId, setDetailId] = useState<SacredDetailId | null>(null);
  const [detailInfo, setDetailInfo] = useState<{ title: string; note: string }>({ title: '', note: '' });
  const [statuePart, setStatuePart] = useState<StatuePartId>(initialStatuePart);
  const [statueInfo, setStatueInfo] = useState<{ title: string; verse: string; text: string }>({
    title: "Daniel's Statue (Daniel 2)",
    verse: 'Daniel 2:31–45',
    text: 'King Nebuchadnezzar dreamed of a great metallic image, and Daniel interpreted the prophetic kingdoms from Babylon to the eternal Kingdom of God. Click any metal tier to zoom in.',
  });
  const [spinning, setSpinning] = useState(false);
  const [lowPower, setLowPower] = useState(powerMode === 'field');
  const [hoverTip, setHoverTip] = useState<{ text: string; x: number; y: number } | null>(null);

  const labels = {
    en: {
      tab: 'THE TABERNACLE (3D)',
      statue: "DANIEL'S STATUE (DAN 2)",
      whole: 'Whole Compound',
      court: 'Outer Court',
      holy: 'Holy Place',
      most: 'Most Holy',
      top: 'Top Plan',
      back: '← Back to Tabernacle',
      rotate: 'Auto-Orbit',
      low: 'Eco Render',
      wholeStatue: 'Whole Statue',
    },
    ja: {
      tab: '荒野の幕屋 (3D)',
      statue: 'ダニエル2章の像 (3D)',
      whole: '全体俯瞰',
      court: '外庭',
      holy: '聖所',
      most: '至聖所',
      top: '平面図',
      back: '← 幕屋全体に戻る',
      rotate: '自動回転',
      low: '省電力',
      wholeStatue: '像全体',
    },
    es: {
      tab: 'EL TABERNÁCULO (3D)',
      statue: 'ESTATUA DE DANIEL 2',
      whole: 'Completo',
      court: 'Atrio Exterior',
      holy: 'Lugar Santo',
      most: 'Santísimo',
      top: 'Vista Superior',
      back: '← Volver al Tabernáculo',
      rotate: 'Rotar',
      low: 'Modo Eco',
      wholeStatue: 'Estatua Completa',
    },
    fr: {
      tab: 'LE TABERNACLE (3D)',
      statue: 'STATUE DE DANIEL 2',
      whole: 'Ensemble',
      court: 'Parvis',
      holy: 'Lieu Saint',
      most: 'Très Saint',
      top: 'Vue Dessus',
      back: '← Retour au Tabernacle',
      rotate: 'Rotation',
      low: 'Éco',
      wholeStatue: 'Statue Entière',
    },
    pt: {
      tab: 'O TABERNÁCULO (3D)',
      statue: 'ESTÁTUA DE DANIEL 2',
      whole: 'Completo',
      court: 'Pátio Exterior',
      holy: 'Lugar Santo',
      most: 'Santíssimo',
      top: 'Vista Topo',
      back: '← Voltar ao Tabernáculo',
      rotate: 'Girar',
      low: 'Modo Eco',
      wholeStatue: 'Estátua Completa',
    },
  }[lang] || {
    tab: 'THE TABERNACLE (3D)',
    statue: "DANIEL'S STATUE (DAN 2)",
    whole: 'Whole Compound',
    court: 'Outer Court',
    holy: 'Holy Place',
    most: 'Most Holy',
    top: 'Top Plan',
    back: '← Back to Tabernacle',
    rotate: 'Auto-Orbit',
    low: 'Eco Render',
    wholeStatue: 'Whole Statue',
  };

  useEffect(() => {
    const host = stageRef.current;
    if (!host) return;

    let disposed = false;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
    renderer.shadowMap.enabled = !lowPower;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.shadowMap.autoUpdate = false;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.touchAction = 'none';
    host.replaceChildren(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    const setupLights = (sc: THREE.Scene, envInt: number, hemi: number, sun: number, extent: number, mapSize: number) => {
      sc.environment = env;
      (sc as any).environmentIntensity = envInt;
      sc.add(new THREE.HemisphereLight(0xffffff, 0xb4aca0, hemi));
      const d = new THREE.DirectionalLight(0xfff4e8, sun);
      d.position.set(-9, 24, 8).multiplyScalar(extent / 16);
      d.castShadow = true;
      d.shadow.mapSize.set(mapSize, mapSize);
      d.shadow.radius = 5;
      d.shadow.bias = -0.0005;
      d.shadow.normalBias = 0.02;
      Object.assign(d.shadow.camera, {
        left: -extent,
        right: extent,
        top: extent,
        bottom: -extent,
        near: 0.5,
        far: extent * 4,
      });
      sc.add(d);
    };

    const scene = new THREE.Scene();
    setupLights(scene, 0.4, 0.62, 1.28, 16, 1536);
    const tabernacle = createTabernacle();
    scene.add(tabernacle.group);

    const camera = new THREE.PerspectiveCamera(11, 1, 1, 700);
    const controls = new OrbitControls(camera, renderer.domElement);
    Object.assign(controls, { enableDamping: true, maxPolarAngle: 1.45, minDistance: 8, maxDistance: 320, autoRotateSpeed: 1.2 });

    const wholeTarget = (() => {
      const d = REF.dir.clone().addScaledVector(REF.up, 204 / REF.f).normalize();
      return REF.pos.clone().addScaledVector(d, (0.4 - REF.pos.y) / REF.dir.y);
    })();

    const detailCamera = new THREE.PerspectiveCamera(28, 1, 0.1, 100);
    const detailControls = new OrbitControls(detailCamera, renderer.domElement);
    Object.assign(detailControls, { enableDamping: true, enablePan: false, maxPolarAngle: 1.52, autoRotateSpeed: 1.6, enabled: false });

    let curView: TabernacleSectionView = 'whole';
    let tween: { from: THREE.Spherical; to: THREE.Spherical; a: THREE.Vector3; b: THREE.Vector3; t0: number } | null = null;
    let detail: { scene: THREE.Scene; model: any; radius: number } | null = null;
    let reqCounter = 0;
    let statue: any = null;
    let statueShown = false;
    let statueLoading: Promise<void> | null = null;
    let low = lowPower;
    let scale = 1;
    let spinOn = false;

    const getSize = () => ({
      w: Math.max(240, host.clientWidth || 800),
      h: Math.max(240, host.clientHeight || 520),
    });

    const pose = (v: TabernacleSectionView) => {
      const half = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
      const narrow = Math.min(1, camera.aspect);
      if (v === 'whole') return { target: wholeTarget, position: REF.pos };
      if (v === 'top') {
        const target = new THREE.Vector3(0, 0, 0);
        const h = Math.max(12.4, 7.4 / camera.aspect) / half;
        return { target, position: new THREE.Vector3(0, h, h * 0.01) };
      }
      const s = SECTIONS[v];
      const target = new THREE.Vector3(...s.at);
      const dist = s.radius / half / narrow;
      const e = THREE.MathUtils.degToRad(s.elev);
      const a = THREE.MathUtils.degToRad(s.az);
      return {
        target,
        position: target.clone().add(
          new THREE.Vector3(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)).multiplyScalar(dist)
        ),
      };
    };

    const go = (v: TabernacleSectionView, instant = false) => {
      curView = v;
      setSection(v);
      const p = pose(v);
      const from = new THREE.Spherical().setFromVector3(camera.position.clone().sub(controls.target));
      const to = new THREE.Spherical().setFromVector3(p.position.clone().sub(p.target));
      if (instant || still) {
        controls.target.copy(p.target);
        camera.position.copy(p.position);
        controls.update();
        tween = null;
      } else {
        tween = { from, to, a: controls.target.clone(), b: p.target.clone(), t0: performance.now() };
      }
      tabernacle.setVeilOpacity(v === 'most' ? 0.18 : 1);
      tabernacle.fire.setOpacity(v === 'whole' ? 1 : v === 'court' ? 0.55 : 0);
      renderer.shadowMap.needsUpdate = true;
    };

    const frameDetail = () => {
      if (!detail) return;
      const box = new THREE.Box3().setFromObject(detail.model.group);
      const centre = box.getCenter(new THREE.Vector3());
      const half = Math.tan(THREE.MathUtils.degToRad(detailCamera.fov / 2));
      const dist = (detail.radius * 1.02) / half / Math.min(1, detailCamera.aspect);
      detailControls.target.copy(centre);
      detailCamera.position
        .copy(centre)
        .addScaledVector(new THREE.Vector3(...(detail.model.view ?? [1, 0.8, 1.5])).normalize(), dist);
      detailControls.minDistance = dist * 0.35;
      detailControls.maxDistance = dist * 1.8;
      detailControls.update();
    };

    const releaseDetail = () => {
      if (!detail) return;
      disposeTree(detail.scene);
      detail.scene.traverse((o: any) => o.shadow?.dispose());
      detail = null;
    };

    const closeDetail = () => {
      reqCounter++;
      releaseDetail();
      setDetailId(null);
      detailControls.enabled = false;
      controls.enabled = !statueShown;
      renderer.shadowMap.needsUpdate = true;
    };

    const openDetail = async (id: SacredDetailId) => {
      const mine = ++reqCounter;
      setHoverTip(null);
      setDetailId(id);
      setDetailInfo({ title: 'Loading 3D Artifact…', note: '' });
      let model: any;
      try {
        model = await (loadDetail as any)[id]();
      } catch {
        if (mine === reqCounter) setDetailInfo({ title: 'Could not load 3D model.', note: '' });
        return;
      }
      if (disposed || mine !== reqCounter) {
        disposeTree(model.group);
        return;
      }
      releaseDetail();
      const s = new THREE.Scene();
      s.background = new THREE.Color(isCream ? 0xf3ead6 : 0x17151f);
      setupLights(s, 0.75, 0.38, 1.32, 4, 1024);
      s.add(model.group);
      const box = new THREE.Box3().setFromObject(model.group);
      const size = box.getSize(new THREE.Vector3());
      const floor = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.ShadowMaterial({ opacity: 0.16 }));
      floor.rotation.x = -Math.PI / 2;
      floor.position.y = -0.002;
      floor.receiveShadow = true;
      s.add(floor);
      detail = { scene: s, model, radius: size.length() / 2 };
      controls.enabled = false;
      detailControls.enabled = true;
      detailControls.autoRotate = spinOn;
      frameDetail();
      renderer.shadowMap.needsUpdate = true;
      setDetailInfo({ title: model.title, note: model.note });
    };

    const ensureStatue = async () => {
      if (statue) return;
      const { createStatueView } = await import('../models3d/statue/view.js');
      statue = await createStatueView(
        renderer.domElement,
        (s: THREE.Scene) => {
          setupLights(s, 0.62, 0.25, 0.8, 12, 1024);
          s.children.forEach((o) => {
            if (o instanceof THREE.DirectionalLight) {
              o.position.set(-9, 32, 20);
              o.target.position.set(0, 7, 0);
              o.shadow.camera.far = 60;
              s.add(o.target);
            }
          });
        },
        (id: StatuePartId, info: { title: string; verse: string; text: string }) => {
          if (disposed) return;
          setStatuePart(id);
          setStatueInfo(info);
        },
        still
      );
      const { w, h } = getSize();
      statue.resize(w, h);
      statue.select(initialStatuePart, true);
      statue.controls.autoRotate = spinOn;
    };

    const showExhibit = async (next: Biblical3DExhibit) => {
      if (detail) closeDetail();
      statueShown = next === 'statue';
      setExhibit(next);
      setHoverTip(null);
      controls.enabled = !statueShown;
      if (statue) statue.controls.enabled = statueShown;
      renderer.shadowMap.needsUpdate = true;
      if (statueShown && !statue) {
        setStatueInfo({ title: 'Loading Nebuchadnezzar’s Statue…', verse: 'Daniel 2:31–45', text: 'Unpacking sculpted metallic tiers…' });
        try {
          await (statueLoading ??= ensureStatue());
        } catch {
          statueLoading = null;
          setStatueInfo({ title: 'Could not load statue mesh.', verse: '', text: 'Verify /resources/3d/statue-mesh.json is reachable.' });
          return;
        }
        if (statue) statue.controls.enabled = statueShown;
        renderer.shadowMap.needsUpdate = true;
      }
    };

    const resize = () => {
      const { w, h } = getSize();
      renderer.setPixelRatio((low ? 0.72 : Math.min(window.devicePixelRatio || 1, 1.5)) * scale);
      renderer.setSize(w, h, false);
      camera.aspect = detailCamera.aspect = w / h;
      camera.fov = 2 * THREE.MathUtils.radToDeg(Math.atan(Math.max(900 / REF.f, 975 / REF.f / (w / h))));
      camera.updateProjectionMatrix();
      detailCamera.updateProjectionMatrix();
      if (statue) {
        statue.resize(w, h);
        statue.select(statue.selected(), true);
      }
    };

    // Raycasting for hover tooltips & click-to-inspect
    const ray = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    const pickTab = (e: PointerEvent) => {
      const r = renderer.domElement.getBoundingClientRect();
      ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2);
      ray.setFromCamera(ndc, detail ? detailCamera : camera);
      const root = detail ? detail.model.group : tabernacle.group;
      for (const h of ray.intersectObject(root, true)) {
        if (!(h.object as THREE.Mesh).isMesh) continue;
        let o: any = h.object;
        while (o && o.userData?.label === undefined) o = o.parent;
        const label = o?.userData?.label ?? '';
        if (!detail && curView === 'most' && label.startsWith('The veil')) continue;
        return { point: h.point, label, detail: o?.userData?.detail as SacredDetailId | undefined };
      }
      return null;
    };

    const pickStat = (e: PointerEvent): StatuePartId => {
      if (!statue) return null;
      const r = renderer.domElement.getBoundingClientRect();
      ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2);
      ray.setFromCamera(ndc, statue.camera);
      return statue.pick(ray);
    };

    let down: { x: number; y: number } | null = null;
    let lastHover = 0;
    const canvas = renderer.domElement;

    const onDown = (e: PointerEvent) => {
      down = { x: e.clientX, y: e.clientY };
      tween = null;
    };
    const onMove = (e: PointerEvent) => {
      if (e.buttons) {
        setHoverTip(null);
        return;
      }
      if (e.timeStamp - lastHover < 85) return;
      lastHover = e.timeStamp;
      const r = host.getBoundingClientRect();
      const lx = e.clientX - r.left + 12;
      const ly = e.clientY - r.top + 12;
      if (statueShown) {
        const over = pickStat(e);
        canvas.style.cursor = over ? 'pointer' : '';
        setHoverTip(over ? { text: (STATUE_PARTS as any)[over]?.chip || over, x: lx, y: ly } : null);
        return;
      }
      const h = pickTab(e);
      canvas.style.cursor = h && !detail && (h.detail || sectionAt(h.point)) ? 'pointer' : '';
      if (!h?.label) {
        setHoverTip(null);
        return;
      }
      setHoverTip({ text: !detail && h.detail ? `${h.label} — click to inspect 3D` : h.label, x: lx, y: ly });
    };
    const onLeave = () => setHoverTip(null);
    const onUp = (e: PointerEvent) => {
      if (!down || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 6 || e.button !== 0) return;
      if (statueShown) {
        const part = pickStat(e);
        if (part && statue) statue.select(part);
        return;
      }
      if (detail) return;
      const h = pickTab(e);
      if (!h) return;
      if (h.detail) {
        void openDetail(h.detail);
        return;
      }
      const sec = (h.label.startsWith('The veil') ? 'most' : sectionAt(h.point)) as TabernacleSectionView | null;
      if (sec && sec !== curView) go(sec);
    };

    canvas.addEventListener('pointerdown', onDown);
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerleave', onLeave);
    canvas.addEventListener('pointerup', onUp);

    const ro = new ResizeObserver(() => {
      resize();
      go(curView, true);
      frameDetail();
    });
    ro.observe(host);

    apiRef.current = {
      go,
      openDetail,
      closeDetail,
      showExhibit,
      selectStatuePart: (p) => statue?.select(p),
      setSpin: (on) => {
        spinOn = on;
        controls.autoRotate = on;
        detailControls.autoRotate = on;
        if (statue) statue.controls.autoRotate = on;
      },
      setLowPower: (on) => {
        low = on;
        scale = 1;
        renderer.shadowMap.enabled = !on;
        renderer.shadowMap.needsUpdate = true;
        for (const s of [scene, detail?.scene, statue?.scene]) {
          s?.traverse((o: any) => {
            const m = o.material;
            if (m) (Array.isArray(m) ? m : [m]).forEach((x: any) => (x.needsUpdate = true));
          });
        }
        resize();
      },
    };

    resize();
    go('whole', true);
    tabernacle.update(1);
    if (initialExhibit === 'statue') {
      void showExhibit('statue');
    } else if (initialDetail) {
      void openDetail(initialDetail);
    }

    let last = 0;
    let slow = 0;
    renderer.setAnimationLoop((ms: number) => {
      const interval = 1000 / (low ? 15 : 30);
      if (ms - last < interval - 3) return;
      const gap = ms - last;
      last = ms;
      if (gap < 500) slow = gap > interval * 1.5 ? slow + 1 : Math.max(0, slow - 1);
      if (slow > 30 && scale > 0.55) {
        scale -= 0.15;
        slow = 0;
        resize();
      }
      if (statueShown) {
        if (statue) {
          statue.update(ms);
          renderer.render(statue.scene, statue.camera);
        }
        return;
      }
      if (tween) {
        const k = Math.min(1, (ms - tween.t0) / 900);
        const e = k * k * (3 - 2 * k);
        const { from, to } = tween;
        const turn = THREE.MathUtils.euclideanModulo(to.theta - from.theta + Math.PI, Math.PI * 2) - Math.PI;
        const s = new THREE.Spherical(
          THREE.MathUtils.lerp(from.radius, to.radius, e),
          THREE.MathUtils.lerp(from.phi, to.phi, e),
          from.theta + turn * e
        );
        controls.target.lerpVectors(tween.a, tween.b, e);
        camera.position.setFromSpherical(s).add(controls.target);
        if (k === 1) tween = null;
      }
      if (detail) {
        detailControls.update();
        if (!still) detail.model.update?.(ms / 1000);
        renderer.render(detail.scene, detailCamera);
      } else {
        controls.update();
        if (!still) tabernacle.update(ms / 1000);
        renderer.render(scene, camera);
      }
    });

    return () => {
      disposed = true;
      ro.disconnect();
      renderer.setAnimationLoop(null);
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerleave', onLeave);
      canvas.removeEventListener('pointerup', onUp);
      releaseDetail();
      disposeTree(tabernacle.group);
      if (statue?.scene) disposeTree(statue.scene);
      env.dispose();
      controls.dispose();
      detailControls.dispose();
      renderer.dispose();
    };
  }, [isCream]);

  const pillBase = isCream
    ? 'bg-[#F5E9CE]/92 border-[#2B241C]/45 text-[#221C16] hover:bg-[#E5D2AA]'
    : 'bg-[#18161E]/92 border-[#EBE4D6]/30 text-[#F2ECE1] hover:border-[#F0CC66]';
  const pillActive = isCream
    ? 'bg-[#221C16] border-[#221C16] text-[#F5E9CE] font-bold'
    : 'bg-[#F0CC66] border-[#F0CC66] text-[#141218] font-bold';

  const visibleObjects = TABERNACLE_OBJECTS.filter(
    ([, , sec]) => section === 'whole' || section === 'top' || sec === section
  );

  return (
    <div
      className="relative w-full h-full min-h-[500px] overflow-hidden select-none"
      style={{
        background: isCream
          ? 'radial-gradient(120% 110% at 40% 30%, #F5ECDA, #DECFA8)'
          : 'radial-gradient(120% 110% at 40% 30%, #24212E, #110F17)',
      }}
    >
      {/* WebGL Stage */}
      <div ref={stageRef} className="absolute inset-0 w-full h-full" />

      {/* Top HUD: Exhibit Switcher + Zone / Detail Controls */}
      <div className="absolute top-3 left-3 right-3 z-10 pointer-events-none flex flex-col gap-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5 pointer-events-auto font-mono text-[10.5px]">
            <button
              type="button"
              onClick={() => {
                playClick();
                void apiRef.current?.showExhibit('tabernacle');
              }}
              className={`px-3 py-1.5 border uppercase tracking-wider transition-colors ${
                exhibit === 'tabernacle' ? pillActive : pillBase
              }`}
            >
              01 · {labels.tab}
            </button>
            <button
              type="button"
              onClick={() => {
                playClick();
                void apiRef.current?.showExhibit('statue');
              }}
              className={`px-3 py-1.5 border uppercase tracking-wider transition-colors ${
                exhibit === 'statue' ? pillActive : pillBase
              }`}
            >
              02 · {labels.statue}
            </button>
          </div>

          <div className="flex flex-wrap gap-1.5 pointer-events-auto font-mono text-[10px]">
            <button
              type="button"
              onClick={() => {
                const next = !spinning;
                setSpinning(next);
                apiRef.current?.setSpin(next);
              }}
              className={`px-2.5 py-1 border uppercase ${spinning ? pillActive : pillBase}`}
            >
              {labels.rotate}
            </button>
            <button
              type="button"
              onClick={() => {
                const next = !lowPower;
                setLowPower(next);
                apiRef.current?.setLowPower(next);
              }}
              className={`px-2.5 py-1 border uppercase ${lowPower ? pillActive : pillBase}`}
            >
              {labels.low}
            </button>
          </div>
        </div>

        {/* Tabernacle Zone Controls */}
        {exhibit === 'tabernacle' && !detailId && (
          <div className="space-y-1.5">
            <div className="flex flex-wrap gap-1.5 pointer-events-auto font-mono text-[10px]">
              {(
                [
                  ['whole', labels.whole],
                  ['court', labels.court],
                  ['holy', labels.holy],
                  ['most', labels.most],
                  ['top', labels.top],
                ] as [TabernacleSectionView, string][]
              ).map(([vid, vlbl]) => (
                <button
                  key={vid}
                  type="button"
                  onClick={() => {
                    playClick();
                    setSpinning(false);
                    apiRef.current?.setSpin(false);
                    apiRef.current?.go(vid);
                  }}
                  className={`px-2.5 py-1 border uppercase ${section === vid ? pillActive : pillBase}`}
                >
                  {vlbl}
                </button>
              ))}
            </div>
            <div
              className={`inline-block max-w-xl px-2.5 py-1 border text-[11px] backdrop-blur-sm ${
                isCream ? 'bg-[#F5E9CE]/85 border-[#2B241C]/30 text-[#221C16]' : 'bg-[#141218]/80 border-[#EBE4D6]/20 text-[#F2ECE1]'
              }`}
            >
              {section === 'whole' || section === 'top'
                ? 'Click any courtyard zone to zoom in, or click any sacred vessel to inspect its detailed 3D geometry.'
                : SECTIONS[section].hint}
            </div>
          </div>
        )}

        {/* Sacred Vessel Detail Banner */}
        {exhibit === 'tabernacle' && detailId && (
          <div
            className={`max-w-xl p-3 border pointer-events-auto backdrop-blur-md space-y-1 ${
              isCream ? 'bg-[#F5E9CE]/95 border-[#2B241C]/45 text-[#221C16]' : 'bg-[#18161E]/95 border-[#F0CC66]/50 text-[#F2ECE1]'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => {
                  playClick();
                  apiRef.current?.closeDetail();
                }}
                className={`px-2.5 py-1 border font-mono text-[10px] font-bold uppercase ${pillBase}`}
              >
                {labels.back}
              </button>
              <span className="font-mono text-[9.5px] uppercase opacity-65">DRAG TO ORBIT · SCROLL TO ZOOM</span>
            </div>
            <h3 className="font-serif font-bold text-base pt-1">{detailInfo.title}</h3>
            {detailInfo.note && <p className="text-xs leading-relaxed opacity-85">{detailInfo.note}</p>}
          </div>
        )}
      </div>

      {/* Bottom Sacred Furnishings Bar (Tabernacle Overview) */}
      {exhibit === 'tabernacle' && !detailId && (
        <div className="absolute bottom-3 left-3 right-3 z-10 pointer-events-none flex flex-wrap gap-1.5 font-mono text-[10px]">
          {visibleObjects.map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                playClick();
                void apiRef.current?.openDetail(id);
              }}
              className={`pointer-events-auto px-3 py-1.5 border uppercase tracking-wider backdrop-blur-sm ${pillBase}`}
            >
              ✦ {label}
            </button>
          ))}
        </div>
      )}

      {/* Daniel 2 Prophetic Statue Inspector Card */}
      {exhibit === 'statue' && (
        <aside
          className={`absolute right-3 bottom-3 sm:top-16 sm:bottom-auto w-[calc(100%-24px)] sm:w-80 max-h-[46%] sm:max-h-[calc(100%-80px)] overflow-y-auto z-10 p-3.5 border backdrop-blur-md space-y-2.5 ${
            isCream ? 'bg-[#F5E9CE]/95 border-[#2B241C]/45 text-[#221C16]' : 'bg-[#18161E]/94 border-[#EBE4D6]/25 text-[#F2ECE1]'
          }`}
        >
          <div className="font-mono text-[9.5px] uppercase tracking-widest text-[#F0CC66] font-bold">
            PROPHETIC IMAGE · DANIEL 2:31–45
          </div>
          <h3 className="font-serif font-bold text-base leading-snug">{statueInfo.title}</h3>
          {statueInfo.verse && (
            <p className="font-serif italic text-xs opacity-90 border-l-2 border-[#F0CC66] pl-2.5">{statueInfo.verse}</p>
          )}
          <p className="text-xs leading-relaxed opacity-85">{statueInfo.text}</p>
          <div className="flex flex-wrap gap-1.5 pt-1 font-mono text-[9.5px]">
            <button
              type="button"
              onClick={() => {
                playClick();
                apiRef.current?.selectStatuePart(null);
              }}
              className={`px-2.5 py-1 border uppercase ${statuePart === null ? pillActive : pillBase}`}
            >
              {labels.wholeStatue}
            </button>
            {(Object.keys(STATUE_PARTS) as Exclude<StatuePartId, null>[]).map((pid) => (
              <button
                key={pid}
                type="button"
                onClick={() => {
                  playClick();
                  apiRef.current?.selectStatuePart(pid);
                }}
                className={`px-2.5 py-1 border uppercase ${statuePart === pid ? pillActive : pillBase}`}
              >
                {(STATUE_PARTS as any)[pid].chip}
              </button>
            ))}
          </div>
        </aside>
      )}

      {/* Hover Tooltip */}
      {hoverTip && (
        <div
          style={{ left: hoverTip.x, top: hoverTip.y }}
          className="pointer-events-none absolute z-20 max-w-xs px-2.5 py-1 bg-[#141218]/95 border border-[#F0CC66]/50 text-[#F2ECE1] font-mono text-[10px] shadow-lg"
        >
          {hoverTip.text}
        </div>
      )}
    </div>
  );
};

export default Tabernacle3DExplorer;
