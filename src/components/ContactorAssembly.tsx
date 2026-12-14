import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { useLanguage } from '../language';

const parts: [string, string, string, string][] = [
  ['静铁芯', 'Fixed core', '磁通沿铁芯闭合。极面异物会增大气隙，交流机型还须检查短路环。', 'Magnetic flux closes around the core. Debris widens the air gap; check shading rings on AC coils.'],
  ['励磁线圈', 'Operating coil', '独立控制电源建立磁场。有命令不等于线圈端有足够电压。', 'Separate control feed builds the magnetic field. A run command never proves full coil volts.'],
  ['衔铁与推杆', 'Armature & carrier', '吸力克服弹簧力带动触桥；机构卡涩时，电气指令和实际行程可能相反。', 'Magnetic pull overcomes return springs; mechanical binding can decouple electrical signal from travel.'],
  ['动触桥', 'Moving bridge', '桥片同时连接两侧静触头。撤销命令后仍有负载电流，应警惕粘连或其他供电路径。', 'Bridges both stationary contacts. Load current with coil de-energized flags welded poles or backfeed.'],
  ['静触头', 'Stationary contacts', '接触电阻在带载时产生 I²R 损耗。着色表示等效损耗，不是材料温度。', 'Contact resistance creates I²R heat under load. Red glow represents relative dissipation, not surface temp.'],
];
type Frame = { energized: boolean; closed: boolean; watts: number; gap: number; selected: number };

export default function ContactorAssembly(props: Pick<Frame, 'energized' | 'closed' | 'watts'>) {
  const { zh, pick } = useLanguage();
  const host = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const update = useRef<(state: Frame) => void>();
  const [gap, setGap] = useState(0);
  const [selected, select] = useState(1);
  const [fallback, setFallback] = useState(false);
  useEffect(() => {
    const label = pick('Single-pole contactor 3D cutaway — drag to orbit, scroll to zoom, or pick parts below', '接触器单极剖面，拖动旋转，滚轮缩放，或用下方按钮选件');
    canvasRef.current?.setAttribute('aria-label', label);
  }, [pick]);
  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const canvas = document.createElement('canvas');
    canvasRef.current = canvas;
    const context = canvas.getContext('webgl2', { antialias: true });
    if (!context) { setFallback(true); return; }
    const renderer = new THREE.WebGLRenderer({ canvas, context, alpha: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    canvas.setAttribute('aria-label', 'Single-pole contactor 3D cutaway — drag to orbit, scroll to zoom, or pick parts below');
    el.append(canvas);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 80);
    camera.position.set(4, 3.4, 8.5);
    const controls = new OrbitControls(camera, canvas);
    controls.minDistance = 4;
    controls.maxDistance = 17;
    controls.enablePan = false;
    const draw = () => renderer.render(scene, camera);
    controls.addEventListener('change', draw);
    const sun = new THREE.DirectionalLight(0xfff1df, 3);
    sun.position.set(4, 7, 3);
    scene.add(sun, new THREE.HemisphereLight(0xddefff, 0x8a7761, 2));
    const groups = parts.map(() => new THREE.Group());
    scene.add(...groups);
    const meshes: THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>[] = [];
    function add(id: number, geometry: THREE.BufferGeometry, color: number, x: number, y: number, z = 0) {
      const mesh = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ color, metalness: 0.42, roughness: 0.32 }));
      mesh.position.set(x, y, z);
      mesh.userData.part = id;
      groups[id].add(mesh);
      meshes.push(mesh);
      return mesh;
    }
    const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);
    add(0, box(2.65, 0.28, 1.05), 0x768599, 0, -1.5);
    for (const x of [-1.14, 0, 1.14]) add(0, box(0.36, 1.4, 0.94), 0x8191a1, x, -0.66);
    for (let i = 0; i < 13; i++) {
      add(1, new THREE.TorusGeometry(0.74, 0.047, 10, 48), 0xd4773a, 0, -1.26 + i * 0.098).rotation.x = Math.PI / 2;
    }
    add(2, box(2.65, 0.28, 1.04), 0xbcc7d2, 0, 0.18);
    add(2, box(0.48, 0.86, 0.48), 0x627282, 0, 0.75);
    add(3, box(2.56, 0.16, 0.64), 0xe79655, 0, 1.26);
    for (const sign of [-1, 1]) {
      add(4, box(1.05, 0.2, 0.68), 0xc77b41, sign * 1.32, 0.92);
      for (const id of [3, 4]) add(id, new THREE.CylinderGeometry(0.19, 0.19, 0.08, 24), 0xcdd6db, sign * 1.04, id === 3 ? 1.14 : 1.06);
      add(4, new THREE.CylinderGeometry(0.16, 0.16, 0.15, 6), 0x97a5b6, sign * 1.62, 1.08);
    }
    update.current = frame => {
      const split = frame.gap / 100;
      groups[0].position.y = -split;
      groups[1].position.z = 1.9 * split;
      groups[2].position.y = (frame.energized ? 0 : 0.33) + split * 0.5;
      groups[3].position.y = (frame.closed ? 0 : 0.33) + split * 1.5;
      groups[4].position.y = split * 0.5;
      for (const mesh of meshes) {
        const id = mesh.userData.part;
        mesh.material.emissive.setHex(id === frame.selected ? 0x196a93 : 0);
        if (id >= 3) mesh.material.emissive.r += Math.min(1, frame.watts / 10);
      }
      draw();
    };
    const observer = new ResizeObserver(() => {
      if (!el.clientWidth || !el.clientHeight) return;
      camera.aspect = el.clientWidth / el.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(el.clientWidth, el.clientHeight);
      draw();
    });
    observer.observe(el);
    const ray = new THREE.Raycaster();
    let start = [0, 0];
    canvas.onpointerdown = e => { start = [e.clientX, e.clientY]; };
    canvas.onclick = e => {
      if (Math.hypot(e.clientX - start[0], e.clientY - start[1]) > 5) return;
      ray.setFromCamera(new THREE.Vector2(2 * e.offsetX / canvas.clientWidth - 1, 1 - 2 * e.offsetY / canvas.clientHeight), camera);
      const hit = ray.intersectObjects(meshes, false)[0];
      if (hit) select(hit.object.userData.part);
    };
    return () => {
      observer.disconnect();
      controls.dispose();
      for (const mesh of meshes) { mesh.geometry.dispose(); mesh.material.dispose(); }
      renderer.dispose();
      canvas.remove();
      update.current = undefined;
    };
  }, []);
  useEffect(() => update.current?.({ ...props, gap, selected }), [props, gap, selected]);
  return <section>
    <h3>{pick('Contactor · Single-pole 3D cutaway', '接触器 · 单极结构示意')}</h3>
    <p>{pick('Drag to orbit, scroll to zoom. Blue marks selection; red shows contact dissipation. Exploded view does not show live gap.', '拖动旋转，滚轮缩放。蓝色标出选件，红色表示触点损耗。爆炸视图不代表通电间隙。')}</p>
    <div className="assembly" hidden={fallback} ref={host} />
    {fallback ? <p>{pick('WebGL 2 unavailable; inspect parts below.', '当前浏览器没有 WebGL 2，使用下方部件索引。')}</p> :
      <label className="rig-input">{pick('Explode distance', '分解距离')} <output>{gap}%</output>
        <input type="range" min="0" max="100" value={gap} onChange={e => setGap(Number(e.target.value))} />
      </label>}
    <div className="pill-row">{parts.map(([nameZh, nameEn], i) => <button type="button" key={nameZh}
      onClick={() => select(i)} className={`btn ${selected === i ? 'btn-on' : ''}`}>{zh ? nameZh : nameEn}</button>)}</div>
    <p>{zh ? parts[selected][2] : parts[selected][3]}</p>
  </section>;
}
