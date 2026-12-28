import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { MEDIA_ASSETS } from '../../data/scenes';

export type DeviceViewPreset = 'hero' | 'optics' | 'exploded' | 'side';

interface ProjectedLabel {
  id: string;
  title: string;
  detail: string;
  x: number;
  y: number;
  visible: boolean;
}

interface PortableDeviceViewerProps {
  preset: DeviceViewPreset;
  explodedAmount: number; // 0 to 1
  onUserInteract?: () => void;
}

const isSoftwareGl = (() => {
  if (typeof document === 'undefined') return false;
  const gl = document.createElement('canvas').getContext('webgl2');
  if (!gl) return true;
  const ext = gl.getExtension('WEBGL_debug_renderer_info');
  const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
  const gpu = String(gl.getParameter(param));
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
})();

// Pre-allocated math helpers (Zero GC in render loop)
const _projVec = new THREE.Vector3();
const _targetCam = new THREE.Vector3();
const _targetLook = new THREE.Vector3();

const CALLOUT_SPECS = [
  { id: 'eyecup', title: 'Ergonomic Eyecup', detail: 'Soft patient-facing interface' },
  { id: 'lens', title: 'Optical Lens Group', detail: 'Conceptual retinal fundus optics' },
  { id: 'led', title: 'Illumination Ring', detail: 'Integrated coaxial lighting' },
  { id: 'sensor', title: 'Camera Sensor', detail: 'Retinal image capture module' },
  { id: 'compute', title: 'Processing Unit', detail: 'Compact embedded compute concept' },
  { id: 'display', title: 'Digital Display', detail: 'Image preview & workflow screen' },
] as const;

export function PortableDeviceViewer({
  preset,
  explodedAmount,
  onUserInteract,
}: PortableDeviceViewerProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const presetRef = useRef<DeviceViewPreset>(preset);
  const explodedRef = useRef<number>(explodedAmount);
  const onUserInteractRef = useRef(onUserInteract);
  onUserInteractRef.current = onUserInteract;

  const cameraTransitionActiveRef = useRef(true);
  const userDraggingRef = useRef(false);

  const [labels, setLabels] = useState<ProjectedLabel[]>([]);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    presetRef.current = preset;
    cameraTransitionActiveRef.current = true;
    userDraggingRef.current = false;
  }, [preset]);

  useEffect(() => {
    explodedRef.current = explodedAmount;
  }, [explodedAmount]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    const width = container.clientWidth || 960;
    const height = container.clientHeight || 600;

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    // Studio environment reflection for brushed metals & optical glass
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 60);
    camera.position.set(4.1, 1.9, 5.2);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minDistance = 2.6;
    controls.maxDistance = 9.5;
    controls.maxPolarAngle = Math.PI * 0.62;
    controls.target.set(0, 0.05, 0);

    controls.addEventListener('start', () => {
      userDraggingRef.current = true;
      cameraTransitionActiveRef.current = false;
      onUserInteractRef.current?.();
    });

    // Balanced 3-point warm/cool studio lighting rig (<= 3 lights with shadow)
    const hemiLight = new THREE.HemisphereLight(0xbbe6f8, 0x0c182c, 0.9);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff4e6, 2.35);
    keyLight.position.set(5, 7, 6);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 20;
    const d = 4.5;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x20d7e5, 1.65);
    rimLight.position.set(-4.8, 3.2, -5.0);
    scene.add(rimLight);

    const fillLight = new THREE.PointLight(0x62e5d6, 1.2, 12, 2);
    fillLight.position.set(-2.5, -1.5, 4.0);
    scene.add(fillLight);

    // Subtle soft radial contact shadow grounding plane
    const shadowCanvas = document.createElement('canvas');
    shadowCanvas.width = 256;
    shadowCanvas.height = 256;
    const shCtx = shadowCanvas.getContext('2d')!;
    const shGrad = shCtx.createRadialGradient(128, 128, 12, 128, 128, 118);
    shGrad.addColorStop(0, 'rgba(0,0,0,0.68)');
    shGrad.addColorStop(0.55, 'rgba(0,0,0,0.22)');
    shGrad.addColorStop(1, 'rgba(0,0,0,0)');
    shCtx.fillStyle = shGrad;
    shCtx.fillRect(0, 0, 256, 256);
    const shadowTex = new THREE.CanvasTexture(shadowCanvas);
    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(5.6, 5.6),
      new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, opacity: 0.65, depthWrite: false }),
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -1.78;
    scene.add(shadowPlane);

    // --- PROCEDURAL PBR MATERIALS ---
    const whiteMedicalMat = new THREE.MeshPhysicalMaterial({
      color: 0xf1f5f9,
      roughness: 0.34,
      metalness: 0.04,
      clearcoat: 0.55,
      clearcoatRoughness: 0.22,
    });

    const navyAnodizedMat = new THREE.MeshPhysicalMaterial({
      color: 0x0a1c3a,
      roughness: 0.42,
      metalness: 0.65,
      clearcoat: 0.35,
      clearcoatRoughness: 0.3,
    });

    const titaniumMat = new THREE.MeshPhysicalMaterial({
      color: 0x94a3b8,
      roughness: 0.22,
      metalness: 0.92,
      anisotropy: isSoftwareGl ? 0 : 0.7,
    });

    const rubberMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      roughness: 0.88,
      metalness: 0.02,
    });

    const cyanEmissiveMat = new THREE.MeshStandardMaterial({
      color: 0x20d7e5,
      emissive: 0x20d7e5,
      emissiveIntensity: 1.65,
      roughness: 0.2,
      metalness: 0.1,
    });

    const lensGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0xdff8ff,
      roughness: 0.04,
      metalness: 0.0,
      ior: 1.72,
      clearcoat: 1.0,
      clearcoatRoughness: 0.02,
      transmission: isSoftwareGl ? 0 : 0.85,
      thickness: 0.55,
      transparent: true,
      opacity: isSoftwareGl ? 0.48 : 1.0,
      attenuationColor: new THREE.Color('#20D7E5'),
      attenuationDistance: 2.2,
    });

    // Procedural PCB texture for internal processing unit
    const pcbCanvas = document.createElement('canvas');
    pcbCanvas.width = 256;
    pcbCanvas.height = 256;
    const pCtx = pcbCanvas.getContext('2d')!;
    pCtx.fillStyle = '#062030';
    pCtx.fillRect(0, 0, 256, 256);
    pCtx.strokeStyle = 'rgba(32,215,229,0.55)';
    pCtx.lineWidth = 2;
    for (let i = 20; i < 240; i += 24) {
      pCtx.beginPath();
      pCtx.moveTo(i, 20);
      pCtx.lineTo(i, 95);
      pCtx.lineTo(i + 14, 110);
      pCtx.lineTo(i + 14, 236);
      pCtx.stroke();
    }
    pCtx.fillStyle = '#0f172a';
    pCtx.fillRect(78, 78, 100, 100);
    pCtx.strokeStyle = '#62E5D6';
    pCtx.strokeRect(78, 78, 100, 100);
    pCtx.fillStyle = '#94a3b8';
    pCtx.font = 'bold 14px monospace';
    pCtx.textAlign = 'center';
    pCtx.fillText('AI CORE', 128, 126);
    pCtx.font = '10px monospace';
    pCtx.fillStyle = '#20D7E5';
    pCtx.fillText('CONCEPT', 128, 144);
    const pcbTex = new THREE.CanvasTexture(pcbCanvas);
    pcbTex.colorSpace = THREE.SRGBColorSpace;
    pcbTex.anisotropy = renderer.capabilities.getMaxAnisotropy();

    // Procedural digital display screen texture (loaded with real fundus image)
    const screenCanvas = document.createElement('canvas');
    screenCanvas.width = 512;
    screenCanvas.height = 384;
    const scCtx = screenCanvas.getContext('2d')!;
    const drawScreenBase = (img?: HTMLImageElement) => {
      scCtx.fillStyle = '#020711';
      scCtx.fillRect(0, 0, 512, 384);
      scCtx.strokeStyle = 'rgba(32,215,229,0.28)';
      scCtx.lineWidth = 2;
      scCtx.strokeRect(10, 10, 492, 364);

      if (img) {
        scCtx.save();
        scCtx.beginPath();
        scCtx.arc(200, 200, 124, 0, Math.PI * 2);
        scCtx.clip();
        scCtx.drawImage(img, 76, 76, 248, 248);
        scCtx.restore();
      } else {
        const rg = scCtx.createRadialGradient(200, 200, 12, 200, 200, 120);
        rg.addColorStop(0, '#f59e0b');
        rg.addColorStop(0.6, '#9a3412');
        rg.addColorStop(1, '#1e0a04');
        scCtx.fillStyle = rg;
        scCtx.beginPath();
        scCtx.arc(200, 200, 120, 0, Math.PI * 2);
        scCtx.fill();
      }

      // Reticle ring
      scCtx.strokeStyle = '#20D7E5';
      scCtx.lineWidth = 1.5;
      scCtx.setLineDash([6, 6]);
      scCtx.beginPath();
      scCtx.arc(200, 200, 134, 0, Math.PI * 2);
      scCtx.stroke();
      scCtx.setLineDash([]);

      // Clean workflow header & labels
      scCtx.fillStyle = '#62E5D6';
      scCtx.font = '600 18px sans-serif';
      scCtx.fillText('OPTISIGHT AI', 348, 92);
      scCtx.fillStyle = '#94a3b8';
      scCtx.font = '13px sans-serif';
      scCtx.fillText('RETINAL PREVIEW', 348, 118);
      scCtx.fillStyle = '#f8fafc';
      scCtx.font = '500 15px sans-serif';
      scCtx.fillText('CLASS 0 / CLASS 1', 348, 178);
      scCtx.fillStyle = '#20D7E5';
      scCtx.font = '12px monospace';
      scCtx.fillText('CONCEPT UI', 348, 202);
      scCtx.fillStyle = '#64748b';
      scCtx.font = '11px sans-serif';
      scCtx.fillText('Screening support only', 348, 310);
      scCtx.fillText('Not a diagnosis', 348, 326);
    };
    drawScreenBase();
    const screenTex = new THREE.CanvasTexture(screenCanvas);
    screenTex.colorSpace = THREE.SRGBColorSpace;
    screenTex.anisotropy = renderer.capabilities.getMaxAnisotropy();

    const fundusImg = new Image();
    fundusImg.crossOrigin = 'anonymous';
    fundusImg.onload = () => {
      drawScreenBase(fundusImg);
      screenTex.needsUpdate = true;
    };
    fundusImg.src = MEDIA_ASSETS.fundusHealthy;

    // --- COMPOSITE 12-PART PORTABLE DEVICE GROUP ---
    const deviceRoot = new THREE.Group();
    scene.add(deviceRoot);

    // 1. Main white chassis shell (beveled cylindrical core + collar)
    const chassisGroup = new THREE.Group();
    const chassisProfile = [
      new THREE.Vector2(0.01, -0.78),
      new THREE.Vector2(0.76, -0.78),
      new THREE.Vector2(0.88, -0.64),
      new THREE.Vector2(0.92, -0.15),
      new THREE.Vector2(0.86, 0.45),
      new THREE.Vector2(0.78, 0.72),
      new THREE.Vector2(0.68, 0.78),
      new THREE.Vector2(0.01, 0.78),
    ];
    const chassisGeo = new THREE.LatheGeometry(chassisProfile, 48);
    chassisGeo.rotateX(Math.PI / 2);
    const chassisMesh = new THREE.Mesh(chassisGeo, whiteMedicalMat);
    chassisMesh.castShadow = true;
    chassisMesh.receiveShadow = true;
    chassisGroup.add(chassisMesh);

    // Upper navy accent saddle
    const saddleGeo = new THREE.BoxGeometry(1.12, 0.24, 1.38);
    const saddleMesh = new THREE.Mesh(saddleGeo, navyAnodizedMat);
    saddleMesh.position.set(0, 0.74, -0.05);
    saddleMesh.castShadow = true;
    chassisGroup.add(saddleMesh);

    // Thin cyan indicator strip along the side
    const stripGeo = new THREE.BoxGeometry(1.78, 0.045, 0.65);
    const stripMesh = new THREE.Mesh(stripGeo, cyanEmissiveMat);
    stripMesh.position.set(0, 0.22, -0.08);
    chassisGroup.add(stripMesh);

    // 2. Ergonomic angled handheld grip (bottom-center pivot below chassis)
    const gripGroup = new THREE.Group();
    const gripShape = new THREE.Shape();
    gripShape.moveTo(-0.28, 0);
    gripShape.quadraticCurveTo(-0.34, -0.65, -0.26, -1.25);
    gripShape.quadraticCurveTo(0, -1.36, 0.26, -1.25);
    gripShape.quadraticCurveTo(0.34, -0.65, 0.28, 0);
    gripShape.closePath();
    const gripGeo = new THREE.ExtrudeGeometry(gripShape, {
      depth: 0.56,
      bevelEnabled: true,
      bevelThickness: 0.08,
      bevelSize: 0.07,
      bevelSegments: 5,
    });
    gripGeo.translate(0, 0, -0.28);
    const gripMesh = new THREE.Mesh(gripGeo, navyAnodizedMat);
    gripMesh.position.set(0, -0.45, -0.18);
    gripMesh.rotation.x = 0.22;
    gripMesh.castShadow = true;
    gripGroup.add(gripMesh);

    // Trigger shutter button on grip
    const triggerMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.09, 24), cyanEmissiveMat);
    triggerMesh.rotation.x = Math.PI / 2 + 0.22;
    triggerMesh.position.set(0, -0.92, 0.26);
    gripGroup.add(triggerMesh);

    chassisGroup.add(gripGroup);
    deviceRoot.add(chassisGroup);

    // 3. Front Optical Lens Barrel (explodes forward +Z)
    const opticsGroup = new THREE.Group();
    const barrelOuter = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.74, 0.55, 48), navyAnodizedMat);
    barrelOuter.rotation.x = Math.PI / 2;
    barrelOuter.position.z = 0.92;
    barrelOuter.castShadow = true;
    opticsGroup.add(barrelOuter);

    const trimRing = new THREE.Mesh(new THREE.TorusGeometry(0.64, 0.035, 16, 64), titaniumMat);
    trimRing.position.z = 1.2;
    opticsGroup.add(trimRing);

    const frontGlass = new THREE.Mesh(new THREE.SphereGeometry(0.56, 48, 24, 0, Math.PI * 2, 0, Math.PI * 0.48), lensGlassMat);
    frontGlass.rotation.x = Math.PI / 2;
    frontGlass.position.z = 0.94;
    frontGlass.renderOrder = 3;
    opticsGroup.add(frontGlass);
    deviceRoot.add(opticsGroup);

    // 4. Coaxial Cyan LED Illumination Ring
    const ledGroup = new THREE.Group();
    const ledRing = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.032, 16, 64), cyanEmissiveMat);
    ledRing.position.z = 1.18;
    ledGroup.add(ledRing);
    const diffuserRing = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.018, 12, 64), whiteMedicalMat);
    diffuserRing.position.z = 1.14;
    ledGroup.add(diffuserRing);
    deviceRoot.add(ledGroup);

    // 5. Soft Silicone Patient Eyecup (explodes furthest forward +Z)
    const eyecupGroup = new THREE.Group();
    const eyecupProfile = [
      new THREE.Vector2(0.54, 0),
      new THREE.Vector2(0.66, 0.04),
      new THREE.Vector2(0.7, 0.25),
      new THREE.Vector2(0.62, 0.46),
      new THREE.Vector2(0.54, 0.5),
      new THREE.Vector2(0.48, 0.36),
      new THREE.Vector2(0.48, 0.0),
    ];
    const eyecupGeo = new THREE.LatheGeometry(eyecupProfile, 48);
    eyecupGeo.rotateX(Math.PI / 2);
    const eyecupMesh = new THREE.Mesh(eyecupGeo, rubberMat);
    eyecupMesh.position.z = 1.22;
    eyecupMesh.castShadow = true;
    eyecupGroup.add(eyecupMesh);
    deviceRoot.add(eyecupGroup);

    // 6. Internal CMOS Retinal Camera Sensor Module (visible when exploded)
    const sensorGroup = new THREE.Group();
    const sensorHousing = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.26, 32), titaniumMat);
    sensorHousing.rotation.x = Math.PI / 2;
    sensorHousing.position.z = 0.32;
    sensorGroup.add(sensorHousing);
    const sensorDie = new THREE.Mesh(
      new THREE.BoxGeometry(0.38, 0.38, 0.06),
      new THREE.MeshPhysicalMaterial({ color: 0x0ea5e9, metalness: 0.9, roughness: 0.12, iridescence: 0.9 }),
    );
    sensorDie.position.z = 0.46;
    sensorGroup.add(sensorDie);
    deviceRoot.add(sensorGroup);

    // 7. Compact AI Processing Unit PCB + Heat Sink (visible when exploded)
    const computeGroup = new THREE.Group();
    const pcbMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.95, 0.95, 0.08),
      new THREE.MeshStandardMaterial({ map: pcbTex, roughness: 0.52, metalness: 0.35 }),
    );
    pcbMesh.position.z = -0.35;
    computeGroup.add(pcbMesh);
    // Heat sink fins
    for (let f = -3; f <= 3; f++) {
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.04, 0.16), titaniumMat);
      fin.position.set(0, f * 0.1, -0.46);
      computeGroup.add(fin);
    }
    deviceRoot.add(computeGroup);

    // 8. Rear Digital Display Assembly (explodes backward -Z)
    const displayGroup = new THREE.Group();
    const screenFrame = new THREE.Mesh(new THREE.BoxGeometry(1.48, 1.12, 0.14), navyAnodizedMat);
    screenFrame.position.set(0, 0.08, -0.92);
    screenFrame.rotation.x = -0.14;
    screenFrame.castShadow = true;
    displayGroup.add(screenFrame);

    const screenGlass = new THREE.Mesh(
      new THREE.PlaneGeometry(1.34, 0.98),
      new THREE.MeshStandardMaterial({
        map: screenTex,
        emissiveMap: screenTex,
        emissive: new THREE.Color(0xffffff),
        emissiveIntensity: 0.72,
        roughness: 0.18,
        metalness: 0.05,
      }),
    );
    screenGlass.position.set(0, 0.08, -0.995);
    screenGlass.rotation.y = Math.PI;
    screenGlass.rotation.x = 0.14;
    displayGroup.add(screenGlass);

    const bezelTrim = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.04, 0.04), titaniumMat);
    bezelTrim.position.set(0, -0.48, -0.87);
    bezelTrim.rotation.x = -0.14;
    displayGroup.add(bezelTrim);
    deviceRoot.add(displayGroup);

    // Thin center alignment axis line visible only when exploded
    const axisGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0, 0, -2.5),
      new THREE.Vector3(0, 0, 2.9),
    ]);
    const axisMat = new THREE.LineBasicMaterial({ color: 0x20d7e5, transparent: true, opacity: 0 });
    const axisLine = new THREE.Line(axisGeo, axisMat);
    deviceRoot.add(axisLine);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 960;
      const h = container.clientHeight || 600;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    const onContextLost = (e: Event) => {
      e.preventDefault();
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    const clock = new THREE.Clock();
    let elapsed = 0;
    let frameId = 0;
    let disposed = false;
    let currentExplode = 0;
    let labelTick = 0;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync && gl.deleteSync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    const anchors: Array<{ id: string; obj: THREE.Object3D; offset: THREE.Vector3 }> = [
      { id: 'eyecup', obj: eyecupGroup, offset: new THREE.Vector3(0, 0.72, 1.48) },
      { id: 'lens', obj: opticsGroup, offset: new THREE.Vector3(0, 0.72, 0.96) },
      { id: 'led', obj: ledGroup, offset: new THREE.Vector3(0, -0.68, 1.15) },
      { id: 'sensor', obj: sensorGroup, offset: new THREE.Vector3(0, 0.56, 0.34) },
      { id: 'compute', obj: computeGroup, offset: new THREE.Vector3(0, -0.68, -0.35) },
      { id: 'display', obj: displayGroup, offset: new THREE.Vector3(0, 0.75, -0.95) },
    ];

    function tick() {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.05) || 0.016;
      elapsed += delta;

      // Damped exploded separation
      const targetExplode = presetRef.current === 'exploded' ? Math.max(explodedRef.current, 0.95) : explodedRef.current;
      currentExplode = THREE.MathUtils.damp(currentExplode, targetExplode, 4.2, delta);

      eyecupGroup.position.z = currentExplode * 1.48;
      ledGroup.position.z = currentExplode * 0.96;
      opticsGroup.position.z = currentExplode * 0.45;
      sensorGroup.position.z = currentExplode * 0.08;
      computeGroup.position.z = -currentExplode * 0.62;
      displayGroup.position.z = -currentExplode * 1.45;
      axisMat.opacity = currentExplode * 0.32;

      // Gentle alive hover & slow rotation when not dragging
      if (!userDraggingRef.current && presetRef.current === 'hero') {
        deviceRoot.rotation.y = THREE.MathUtils.damp(deviceRoot.rotation.y, Math.sin(elapsed * 0.32) * 0.52 + elapsed * 0.08, 1.8, delta);
      } else if (!userDraggingRef.current && presetRef.current === 'exploded') {
        deviceRoot.rotation.y = THREE.MathUtils.damp(deviceRoot.rotation.y, 0.25, 2.5, delta);
      } else if (!userDraggingRef.current) {
        deviceRoot.rotation.y = THREE.MathUtils.damp(deviceRoot.rotation.y, 0, 2.8, delta);
      }
      deviceRoot.position.y = Math.sin(elapsed * 1.1) * 0.045;

      // Smooth damped camera preset transitions
      if (cameraTransitionActiveRef.current && !userDraggingRef.current) {
        const p = presetRef.current;
        if (p === 'hero') {
          _targetCam.set(3.9, 1.55, 4.9);
          _targetLook.set(0, -0.05, 0.1);
        } else if (p === 'optics') {
          _targetCam.set(1.55, 0.55, 3.65);
          _targetLook.set(0, 0.05, 0.9);
        } else if (p === 'exploded') {
          _targetCam.set(5.45, 1.45, 2.8);
          _targetLook.set(0, 0.02, 0.15);
        } else {
          // Side profile revealing rear screen & ergonomics
          _targetCam.set(-3.9, 1.0, -4.1);
          _targetLook.set(0, 0.0, -0.35);
        }
        camera.position.lerp(_targetCam, 1 - Math.exp(-3.4 * delta));
        controls.target.lerp(_targetLook, 1 - Math.exp(-3.4 * delta));
        if (camera.position.distanceTo(_targetCam) < 0.03) {
          cameraTransitionActiveRef.current = false;
        }
      }

      controls.update();
      renderer.render(scene, camera);

      // Update projected callout labels when exploded
      labelTick += 1;
      if (currentExplode > 0.35 && labelTick % 2 === 0 && container) {
        const w = container.clientWidth || 960;
        const h = container.clientHeight || 600;
        const nextLabels: ProjectedLabel[] = CALLOUT_SPECS.map((spec) => {
          const anchor = anchors.find((a) => a.id === spec.id)!;
          _projVec.copy(anchor.offset);
          anchor.obj.localToWorld(_projVec);
          _projVec.project(camera);
          const x = (_projVec.x * 0.5 + 0.5) * w;
          const y = (-_projVec.y * 0.5 + 0.5) * h;
          return {
            id: spec.id,
            title: spec.title,
            detail: spec.detail,
            x,
            y,
            visible: _projVec.z < 1 && x > 40 && x < w - 40 && y > 40 && y < h - 40,
          };
        });
        setLabels(nextLabels);
      } else if (currentExplode <= 0.35 && labelTick % 6 === 0) {
        setLabels((prev) => (prev.length ? [] : prev));
      }

      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    }

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      controls.dispose();
      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).geometry) (obj as THREE.Mesh).geometry.dispose();
        const mat = (obj as THREE.Mesh).material;
        if (mat) {
          if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
          else mat.dispose();
        }
      });
      pcbTex.dispose();
      screenTex.dispose();
      shadowTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (webglFailed) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center bg-[#020711] text-slate-300 px-6 text-center">
        <p className="font-editorial text-3xl text-white mb-2">Conceptual Portable Retinal Imaging Device</p>
        <p className="text-sm text-slate-400 max-w-md">
          Interactive 3D visualization requires WebGL. The concept pairs ergonomic optics, coaxial illumination,
          a camera module, and an embedded processing unit.
        </p>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full select-none">
      <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {/* Projected 3D-to-2D Conceptual Component Callouts (visible in Exploded View) */}
      {labels.length > 0 && (
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {labels.map((lbl) =>
            lbl.visible ? (
              <div
                key={lbl.id}
                className="absolute -translate-x-1/2 -translate-y-1/2 transition-opacity duration-200"
                style={{ left: lbl.x, top: lbl.y }}
              >
                <div className="flex flex-col items-center">
                  <div className="px-2.5 py-1 bg-[#020711]/85 border border-[#20D7E5]/40 rounded text-center shadow-lg">
                    <div className="text-[11px] font-medium text-white whitespace-nowrap leading-tight">
                      {lbl.title}
                    </div>
                    <div className="text-[10px] text-[#62E5D6]/85 whitespace-nowrap leading-tight">
                      {lbl.detail}
                    </div>
                  </div>
                  <div className="w-px h-3 bg-[#20D7E5]/55" />
                </div>
              </div>
            ) : null,
          )}
        </div>
      )}
    </div>
  );
}
