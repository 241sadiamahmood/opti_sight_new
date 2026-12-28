import { useEffect, useRef } from 'react';
import * as THREE from 'three';

interface RetinalParticleFieldProps {
  mode?: 'reveal' | 'finale' | 'ambient';
  className?: string;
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

export function RetinalParticleField({ mode = 'reveal', className = '' }: RetinalParticleFieldProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const modeRef = useRef(mode);
  modeRef.current = mode;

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
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth || window.innerWidth, container.clientHeight || window.innerHeight);
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      48,
      (container.clientWidth || window.innerWidth) / (container.clientHeight || window.innerHeight),
      0.1,
      100,
    );
    camera.position.set(0, 0, 12.5);

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    // 1. Retinal vascular particle disc (Fibonacci + branching radial arms)
    const particleCount = 2400;
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const seeds = new Float32Array(particleCount);

    const cyan = new THREE.Color('#20D7E5');
    const turquoise = new THREE.Color('#62E5D6');
    const white = new THREE.Color('#E2F8FF');
    const tempColor = new THREE.Color();

    for (let i = 0; i < particleCount; i++) {
      const i3 = i * 3;
      const t = i / particleCount;

      if (i < 1500) {
        // Branching retinal vessels radiating from slight optic-disc offset
        const branch = i % 10;
        const baseAngle = (branch / 10) * Math.PI * 2;
        const r = Math.pow(Math.random(), 0.72) * 4.8;
        const wave = Math.sin(r * 1.45 + branch * 0.9) * 0.28 + Math.cos(r * 2.9 - branch) * 0.08;
        const spread = (Math.random() - 0.5) * (0.28 + r * 0.14);
        const angle = baseAngle + wave + spread;
        const x = Math.cos(angle) * r - 0.75;
        const y = Math.sin(angle) * r;
        const z = (Math.random() - 0.5) * 0.55 - (r * r) * 0.04;
        positions[i3] = x;
        positions[i3 + 1] = y;
        positions[i3 + 2] = z;

        const mixAmt = Math.min(1, r / 4.5);
        tempColor.copy(r < 0.7 ? white : cyan).lerp(turquoise, mixAmt * 0.75);
      } else {
        // Outer concentric iris ring & floating dust field
        const angle = Math.random() * Math.PI * 2;
        const radius = i < 2050 ? 4.4 + (Math.random() - 0.5) * 0.65 : 2.2 + Math.random() * 8.5;
        positions[i3] = Math.cos(angle) * radius;
        positions[i3 + 1] = Math.sin(angle) * radius;
        positions[i3 + 2] = (Math.random() - 0.5) * (i < 2050 ? 0.45 : 6.0);
        tempColor.copy(i < 2050 ? cyan : turquoise).multiplyScalar(i < 2050 ? 0.95 : 0.48);
      }

      colors[i3] = tempColor.r;
      colors[i3 + 1] = tempColor.g;
      colors[i3 + 2] = tempColor.b;
      seeds[i] = t * Math.PI * 2 + Math.random() * 2.0;
    }

    const pointsGeo = new THREE.BufferGeometry();
    pointsGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    pointsGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    pointsGeo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));

    // Soft circular particle sprite via CanvasTexture
    const spriteCanvas = document.createElement('canvas');
    spriteCanvas.width = 64;
    spriteCanvas.height = 64;
    const sCtx = spriteCanvas.getContext('2d')!;
    const grad = sCtx.createRadialGradient(32, 32, 2, 32, 32, 30);
    grad.addColorStop(0, 'rgba(255,255,255,1)');
    grad.addColorStop(0.32, 'rgba(98,229,214,0.85)');
    grad.addColorStop(0.7, 'rgba(32,215,229,0.2)');
    grad.addColorStop(1, 'rgba(32,215,229,0)');
    sCtx.fillStyle = grad;
    sCtx.fillRect(0, 0, 64, 64);

    const spriteTex = new THREE.CanvasTexture(spriteCanvas);
    spriteTex.colorSpace = THREE.SRGBColorSpace;

    const pointsMat = new THREE.PointsMaterial({
      size: 0.14,
      map: spriteTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.86,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true,
    });

    const particleCloud = new THREE.Points(pointsGeo, pointsMat);
    rootGroup.add(particleCloud);

    // 2. Delicate orbital retinal meridian lines
    const ringGroup = new THREE.Group();
    const ringRadii = [1.85, 3.1, 4.35, 4.72];
    ringRadii.forEach((radius, idx) => {
      const curvePts: THREE.Vector3[] = [];
      const segments = 96;
      for (let i = 0; i <= segments; i++) {
        const theta = (i / segments) * Math.PI * 2;
        curvePts.push(new THREE.Vector3(Math.cos(theta) * radius, Math.sin(theta) * radius, 0));
      }
      const geo = new THREE.BufferGeometry().setFromPoints(curvePts);
      const mat = new THREE.LineBasicMaterial({
        color: idx % 2 === 0 ? 0x20d7e5 : 0x62e5d6,
        transparent: true,
        opacity: idx === 2 ? 0.24 : 0.11,
      });
      const line = new THREE.Line(geo, mat);
      ringGroup.add(line);
    });
    rootGroup.add(ringGroup);

    // 3. Branching vascular filament tubes radiating from optic disc center
    const vesselGroup = new THREE.Group();
    for (let b = 0; b < 8; b++) {
      const baseAngle = (b / 8) * Math.PI * 2;
      const pts: THREE.Vector3[] = [];
      for (let s = 0; s <= 12; s++) {
        const r = (s / 12) * 4.4;
        const angle = baseAngle + Math.sin(r * 1.3 + b) * 0.25;
        pts.push(new THREE.Vector3(Math.cos(angle) * r - 0.75, Math.sin(angle) * r, -r * r * 0.03));
      }
      const curve = new THREE.CatmullRomCurve3(pts);
      const geo = new THREE.BufferGeometry().setFromPoints(curve.getPoints(32));
      const mat = new THREE.LineBasicMaterial({
        color: 0x20d7e5,
        transparent: true,
        opacity: 0.16,
      });
      vesselGroup.add(new THREE.Line(geo, mat));
    }
    rootGroup.add(vesselGroup);

    let pointerX = 0;
    let pointerY = 0;
    const onPointerMove = (e: PointerEvent) => {
      pointerX = (e.clientX / window.innerWidth - 0.5) * 2;
      pointerY = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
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

    function tick() {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.05) || 0.016;
      elapsed += delta;
      const activeMode = modeRef.current;

      const targetRotY = pointerX * 0.22 + Math.sin(elapsed * 0.18) * 0.14;
      const targetRotX = -pointerY * 0.16 + Math.cos(elapsed * 0.14) * 0.09;
      rootGroup.rotation.y = THREE.MathUtils.damp(rootGroup.rotation.y, targetRotY, 2.5, delta);
      rootGroup.rotation.x = THREE.MathUtils.damp(rootGroup.rotation.x, targetRotX, 2.5, delta);

      particleCloud.rotation.z = elapsed * (activeMode === 'finale' ? 0.06 : 0.045);
      vesselGroup.rotation.z = -elapsed * 0.025;
      ringGroup.rotation.z = elapsed * 0.03;

      const scaleTarget = activeMode === 'ambient' ? 1.15 : activeMode === 'finale' ? 1.08 : 1.0;
      const breathe = 1 + Math.sin(elapsed * 0.7) * 0.025;
      rootGroup.scale.setScalar(
        THREE.MathUtils.damp(rootGroup.scale.x, scaleTarget * breathe, 2.0, delta),
      );

      pointsMat.opacity = activeMode === 'ambient' ? 0.42 : activeMode === 'finale' ? 0.78 : 0.88;

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);

      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).geometry) {
          (obj as THREE.Mesh).geometry.dispose();
        }
        const mat = (obj as THREE.Mesh).material;
        if (mat) {
          if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
          else mat.dispose();
        }
      });
      spriteTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return <div ref={mountRef} className={`w-full h-full pointer-events-none ${className}`} aria-hidden="true" />;
}
