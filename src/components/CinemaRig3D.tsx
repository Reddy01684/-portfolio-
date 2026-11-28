import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ChevronDown, ChevronUp, RotateCcw } from 'lucide-react';

type CameraPresetKey = 'hero' | 'lens' | 'monitor' | 'top';
type LightingMood = 'crimson' | 'noir';

interface CameraPreset {
  label: string;
  pos: [number, number, number];
  target: [number, number, number];
}

const CAMERA_PRESETS: Record<CameraPresetKey, CameraPreset> = {
  hero: { label: 'Hero 3/4', pos: [4.6, 2.45, 5.1], target: [0, 0.72, 0.1] },
  lens: { label: 'Anamorphic', pos: [2.25, 1.45, 5.05], target: [0, 0.78, 1.1] },
  monitor: { label: 'Director HUD', pos: [-3.5, 2.25, -2.75], target: [0.1, 1.15, -0.3] },
  top: { label: 'Overhead', pos: [0.2, 6.2, 2.2], target: [0, 0.7, 0.2] },
};

// Scratch vectors pre-allocated at module scope (zero GC in render loop)
const _targetPos = new THREE.Vector3();
const _targetLook = new THREE.Vector3();

function detectSoftwareWebGL(): boolean {
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function createMicroGrainTexture(size = 256): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const imgData = ctx.createImageData(size, size);
  let seed = 1337;
  const nextRand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < imgData.data.length; i += 4) {
    const v = Math.floor(110 + nextRand() * 48);
    imgData.data[i] = v;
    imgData.data[i + 1] = v;
    imgData.data[i + 2] = v;
    imgData.data[i + 3] = 255;
  }
  ctx.putImageData(imgData, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  return tex;
}

function createKnurlBumpTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 64;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#555555';
  ctx.fillRect(0, 0, 256, 64);
  for (let x = 0; x < 256; x += 4) {
    ctx.fillStyle = x % 8 === 0 ? '#e5e5e5' : '#252525';
    ctx.fillRect(x, 0, 2, 64);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 1);
  return tex;
}

function createMonitorHudTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 320;
  const ctx = canvas.getContext('2d')!;

  const bg = ctx.createLinearGradient(0, 0, 512, 320);
  bg.addColorStop(0, '#130508');
  bg.addColorStop(0.55, '#26080d');
  bg.addColorStop(1, '#090204');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 320);

  // Subtle rule-of-thirds guides
  ctx.strokeStyle = 'rgba(255, 59, 59, 0.28)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(24, 34, 464, 240);
  ctx.beginPath();
  ctx.moveTo(178, 34);
  ctx.lineTo(178, 274);
  ctx.moveTo(334, 34);
  ctx.lineTo(334, 274);
  ctx.moveTo(24, 114);
  ctx.lineTo(488, 114);
  ctx.moveTo(24, 194);
  ctx.lineTo(488, 194);
  ctx.stroke();

  // Center reticle
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(244, 154);
  ctx.lineTo(268, 154);
  ctx.moveTo(256, 142);
  ctx.lineTo(256, 166);
  ctx.stroke();

  // Top telemetry bar
  ctx.fillStyle = '#ff3b3b';
  ctx.beginPath();
  ctx.arc(40, 20, 5.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#f7f4f4';
  ctx.font = '700 14px Inter, sans-serif';
  ctx.fillText('REC  00:34:18:09', 54, 25);
  ctx.fillStyle = '#d4b8ba';
  ctx.font = '600 13px Inter, sans-serif';
  ctx.fillText('4K RAW  ·  24FPS  ·  ANAMORPHIC 2.39:1', 210, 25);

  // Bottom waveform visualization
  ctx.fillStyle = 'rgba(229, 29, 37, 0.22)';
  ctx.fillRect(24, 282, 464, 26);
  for (let i = 0; i < 48; i += 1) {
    const h = 6 + Math.abs(Math.sin(i * 0.55) * 14);
    ctx.fillStyle = i > 34 ? '#ff3b3b' : '#f7f4f4';
    ctx.fillRect(30 + i * 9.5, 304 - h, 5, h);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 124);
  grad.addColorStop(0, 'rgba(0, 0, 0, 0.85)');
  grad.addColorStop(0.55, 'rgba(0, 0, 0, 0.35)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(canvas);
}

interface ExplodablePart {
  object: THREE.Object3D;
  restPos: THREE.Vector3;
  explodeOffset: THREE.Vector3;
}

export function CinemaRig3D() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [activePreset, setActivePreset] = useState<CameraPresetKey>('hero');
  const [explodeAmount, setExplodeAmount] = useState<number>(0);
  const [mood, setMood] = useState<LightingMood>('crimson');
  const [dockCollapsed, setDockCollapsed] = useState<boolean>(false);

  // Mutable refs bridging React UI to Three.js without remounting WebGL
  const controllerRef = useRef<{
    setPreset: (preset: CameraPresetKey) => void;
    setExplode: (amount: number) => void;
    setMood: (nextMood: LightingMood) => void;
    resetView: () => void;
  } | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const width = Math.max(320, container.clientWidth);
    const height = Math.max(320, container.clientHeight);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x090305);
    scene.fog = new THREE.FogExp2(0x090305, 0.055);

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 60);
    camera.position.set(...CAMERA_PRESETS.hero.pos);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2),
    );
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    container.appendChild(renderer.domElement);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';

    // Studio Environment Map via RoomEnvironment + PMREMGenerator (always enabled)
    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmrem.dispose();

    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();

    // Procedural Textures (Zero external 404s)
    const grainTex = createMicroGrainTexture();
    const knurlTex = createKnurlBumpTexture();
    const monitorHudTex = createMonitorHudTexture(maxAnisotropy);
    const shadowDiscTex = createContactShadowTexture();

    // Shared PBR Materials with deliberate roughness/metalness contrast
    const matteCarbonMat = new THREE.MeshStandardMaterial({
      color: 0x161214,
      roughness: 0.78,
      metalness: 0.16,
      bumpMap: grainTex,
      bumpScale: 0.015,
    });
    const brushedAluminumMat = new THREE.MeshPhysicalMaterial({
      color: 0x4b4649,
      roughness: 0.24,
      metalness: 0.92,
      clearcoat: 0.2,
    });
    const darkAnodizedMat = new THREE.MeshStandardMaterial({
      color: 0x20191c,
      roughness: 0.36,
      metalness: 0.78,
      bumpMap: knurlTex,
      bumpScale: 0.025,
    });
    const crimsonAnodizedMat = new THREE.MeshPhysicalMaterial({
      color: 0xe51d25,
      roughness: 0.2,
      metalness: 0.84,
      clearcoat: 0.7,
      clearcoatRoughness: 0.15,
      emissive: 0x450508,
      emissiveIntensity: 0.35,
    });
    const opticalGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0x2a0f18,
      roughness: 0.05,
      metalness: 0.1,
      transmission: isSoftwareGl ? 0 : 0.85,
      transparent: true,
      opacity: isSoftwareGl ? 0.45 : 1,
      ior: 1.62,
      thickness: 0.8,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      depthWrite: false,
    });
    const monitorScreenMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: monitorHudTex,
      emissive: 0xffffff,
      emissiveMap: monitorHudTex,
      emissiveIntensity: 0.75,
      roughness: 0.18,
      metalness: 0.05,
    });
    const plinthMat = new THREE.MeshStandardMaterial({
      color: 0x110709,
      roughness: 0.62,
      metalness: 0.32,
      bumpMap: grainTex,
      bumpScale: 0.008,
    });

    // Studio Turntable Ground Plinth (grounded at y = 0)
    const plinthGroup = new THREE.Group();
    const plinthGeo = new THREE.CylinderGeometry(2.65, 2.85, 0.24, 48);
    const plinthMesh = new THREE.Mesh(plinthGeo, plinthMat);
    plinthMesh.position.y = -0.12;
    plinthMesh.receiveShadow = true;
    plinthGroup.add(plinthMesh);

    const plinthRingGeo = new THREE.TorusGeometry(2.64, 0.022, 12, 64);
    const plinthRing = new THREE.Mesh(plinthRingGeo, crimsonAnodizedMat);
    plinthRing.rotation.x = Math.PI / 2;
    plinthRing.position.y = 0.005;
    plinthGroup.add(plinthRing);

    const contactShadowGeo = new THREE.CircleGeometry(2.1, 48);
    const contactShadowMat = new THREE.MeshBasicMaterial({
      map: shadowDiscTex,
      transparent: true,
      opacity: 0.52,
      depthWrite: false,
    });
    const contactShadow = new THREE.Mesh(contactShadowGeo, contactShadowMat);
    contactShadow.rotation.x = -Math.PI / 2;
    contactShadow.position.y = 0.018;
    plinthGroup.add(contactShadow);
    scene.add(plinthGroup);

    // Composite 12-Part Procedural Cinema Camera & Anamorphic Lens Rig
    const rigRoot = new THREE.Group();
    rigRoot.position.y = 0.02; // sits flush atop plinth
    scene.add(rigRoot);

    const explodables: ExplodablePart[] = [];
    const registerExplodable = (
      object: THREE.Object3D,
      explodeOffset: THREE.Vector3,
    ) => {
      explodables.push({
        object,
        restPos: object.position.clone(),
        explodeOffset,
      });
    };

    // Part 1: Quick-Release Baseplate & Dovetail Mount (bottom-center pivot)
    const basePlateGroup = new THREE.Group();
    const baseGeo = new THREE.BoxGeometry(1.55, 0.18, 1.9);
    const baseMesh = new THREE.Mesh(baseGeo, brushedAluminumMat);
    baseMesh.position.y = 0.09;
    baseMesh.castShadow = true;
    baseMesh.receiveShadow = true;
    basePlateGroup.add(baseMesh);

    // Dual 15mm Support Rods
    const rodGeo = new THREE.CylinderGeometry(0.048, 0.048, 3.1, 20);
    rodGeo.rotateX(Math.PI / 2);
    const leftRod = new THREE.Mesh(rodGeo, brushedAluminumMat);
    leftRod.position.set(-0.34, 0.24, 0.72);
    leftRod.castShadow = true;
    const rightRod = new THREE.Mesh(rodGeo, brushedAluminumMat);
    rightRod.position.set(0.34, 0.24, 0.72);
    rightRod.castShadow = true;
    basePlateGroup.add(leftRod, rightRod);
    rigRoot.add(basePlateGroup);
    registerExplodable(basePlateGroup, new THREE.Vector3(0, -0.45, 0));

    // Part 2: Beveled Main Cinema Camera Chassis (ExtrudeGeometry)
    const bodyShape = new THREE.Shape();
    const bw = 0.64;
    const bh = 0.58;
    const br = 0.1;
    bodyShape.moveTo(-bw + br, -bh);
    bodyShape.lineTo(bw - br, -bh);
    bodyShape.quadraticCurveTo(bw, -bh, bw, -bh + br);
    bodyShape.lineTo(bw, bh - br);
    bodyShape.quadraticCurveTo(bw, bh, bw - br, bh);
    bodyShape.lineTo(-bw + br, bh);
    bodyShape.quadraticCurveTo(-bw, bh, -bw, bh - br);
    bodyShape.lineTo(-bw, -bh + br);
    bodyShape.quadraticCurveTo(-bw, -bh, -bw + br, -bh);

    const chassisGeo = new THREE.ExtrudeGeometry(bodyShape, {
      depth: 1.55,
      bevelEnabled: true,
      bevelThickness: 0.06,
      bevelSize: 0.05,
      bevelSegments: 3,
    });
    chassisGeo.center();

    const chassisGroup = new THREE.Group();
    chassisGroup.position.set(0, 0.98, -0.18);
    const chassisMesh = new THREE.Mesh(chassisGeo, matteCarbonMat);
    chassisMesh.castShadow = true;
    chassisMesh.receiveShadow = true;
    chassisGroup.add(chassisMesh);

    // Part 3: Side Cooling Louvers & Crimson Record Button
    const sideAccentGeo = new THREE.BoxGeometry(0.06, 0.44, 0.92);
    const leftPanel = new THREE.Mesh(sideAccentGeo, darkAnodizedMat);
    leftPanel.position.set(-0.7, 0.04, 0.05);
    const rightPanel = new THREE.Mesh(sideAccentGeo, darkAnodizedMat);
    rightPanel.position.set(0.7, 0.04, 0.05);

    const recBtnGeo = new THREE.CylinderGeometry(0.08, 0.08, 0.06, 24);
    recBtnGeo.rotateZ(Math.PI / 2);
    const recBtn = new THREE.Mesh(recBtnGeo, crimsonAnodizedMat);
    recBtn.position.set(0.72, 0.34, 0.48);
    chassisGroup.add(leftPanel, rightPanel, recBtn);
    rigRoot.add(chassisGroup);

    // Part 4: Rear V-Mount Cinema Battery Pack
    const batteryGroup = new THREE.Group();
    batteryGroup.position.set(0, 0.96, -1.25);
    const batBodyGeo = new THREE.BoxGeometry(1.06, 1.02, 0.44);
    const batBody = new THREE.Mesh(batBodyGeo, darkAnodizedMat);
    batBody.castShadow = true;
    const batStripeGeo = new THREE.BoxGeometry(1.08, 0.1, 0.16);
    const batStripe = new THREE.Mesh(batStripeGeo, crimsonAnodizedMat);
    batStripe.position.set(0, 0.28, -0.15);
    batteryGroup.add(batBody, batStripe);
    rigRoot.add(batteryGroup);
    registerExplodable(batteryGroup, new THREE.Vector3(0, 0, -0.85));

    // Part 5: Top Cheese Plate & Ergonomic Carry Handle (TubeGeometry)
    const handleGroup = new THREE.Group();
    handleGroup.position.set(0, 1.66, -0.18);
    const cheesePlateGeo = new THREE.BoxGeometry(1.18, 0.08, 1.44);
    const cheesePlate = new THREE.Mesh(cheesePlateGeo, brushedAluminumMat);
    cheesePlate.castShadow = true;
    handleGroup.add(cheesePlate);

    const handleCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.04, 0.56),
      new THREE.Vector3(0, 0.42, 0.44),
      new THREE.Vector3(0, 0.46, -0.45),
      new THREE.Vector3(0, 0.04, -0.58),
    ]);
    const handleTubeGeo = new THREE.TubeGeometry(handleCurve, 28, 0.072, 16, false);
    const handleTube = new THREE.Mesh(handleTubeGeo, darkAnodizedMat);
    handleTube.castShadow = true;
    handleGroup.add(handleTube);
    rigRoot.add(handleGroup);
    registerExplodable(handleGroup, new THREE.Vector3(0, 0.65, 0));

    // Part 6: Multi-Stage Anamorphic Lens Barrel (LatheGeometry)
    const lensGroup = new THREE.Group();
    lensGroup.position.set(0, 0.98, 0.65);

    const barrelPoints = [
      new THREE.Vector2(0.42, 0.0),
      new THREE.Vector2(0.48, 0.08),
      new THREE.Vector2(0.48, 0.36),
      new THREE.Vector2(0.54, 0.42),
      new THREE.Vector2(0.54, 0.88),
      new THREE.Vector2(0.58, 0.95),
      new THREE.Vector2(0.58, 1.32),
      new THREE.Vector2(0.52, 1.38),
      new THREE.Vector2(0.46, 1.38),
    ];
    const barrelGeo = new THREE.LatheGeometry(barrelPoints, 40);
    barrelGeo.rotateX(Math.PI / 2);
    const barrelMesh = new THREE.Mesh(barrelGeo, darkAnodizedMat);
    barrelMesh.castShadow = true;
    lensGroup.add(barrelMesh);

    // Part 7: Crimson Anodized Prime Accent Rings
    const ringGeo1 = new THREE.TorusGeometry(0.552, 0.024, 14, 48);
    const ring1 = new THREE.Mesh(ringGeo1, crimsonAnodizedMat);
    ring1.position.z = 0.62;
    const ringGeo2 = new THREE.TorusGeometry(0.588, 0.022, 14, 48);
    const ring2 = new THREE.Mesh(ringGeo2, crimsonAnodizedMat);
    ring2.position.z = 1.18;
    lensGroup.add(ring1, ring2);

    // Part 8: Recessed Multi-Coated Anamorphic Optical Front Element
    const innerReflectorGeo = new THREE.CircleGeometry(0.44, 36);
    const innerReflectorMat = new THREE.MeshStandardMaterial({
      color: 0x3b0b12,
      roughness: 0.1,
      metalness: 0.95,
      emissive: 0x5c0c15,
      emissiveIntensity: 0.55,
    });
    const innerReflector = new THREE.Mesh(innerReflectorGeo, innerReflectorMat);
    innerReflector.position.z = 1.24;

    const glassGeo = new THREE.SphereGeometry(
      0.46,
      32,
      16,
      0,
      Math.PI * 2,
      0,
      Math.PI * 0.32,
    );
    glassGeo.rotateX(Math.PI / 2);
    const glassMesh = new THREE.Mesh(glassGeo, opticalGlassMat);
    glassMesh.position.z = 0.95;
    glassMesh.renderOrder = 3;
    lensGroup.add(innerReflector, glassMesh);
    rigRoot.add(lensGroup);
    registerExplodable(lensGroup, new THREE.Vector3(0, 0, 0.72));

    // Part 9: Cinema Matte Box Hood & French Flag
    const matteBoxGroup = new THREE.Group();
    matteBoxGroup.position.set(0, 0.98, 2.08);
    const hoodFrameGeo = new THREE.BoxGeometry(1.52, 1.06, 0.38);
    const hoodTop = new THREE.Mesh(
      new THREE.BoxGeometry(1.56, 0.07, 0.44),
      matteCarbonMat,
    );
    hoodTop.position.set(0, 0.52, 0);
    const hoodBot = new THREE.Mesh(
      new THREE.BoxGeometry(1.56, 0.07, 0.44),
      matteCarbonMat,
    );
    hoodBot.position.set(0, -0.52, 0);
    const hoodLeft = new THREE.Mesh(
      new THREE.BoxGeometry(0.07, 1.06, 0.44),
      matteCarbonMat,
    );
    hoodLeft.position.set(-0.75, 0, 0);
    const hoodRight = new THREE.Mesh(
      new THREE.BoxGeometry(0.07, 1.06, 0.44),
      matteCarbonMat,
    );
    hoodRight.position.set(0.75, 0, 0);
    // French Flag (angled top light blocker)
    const flagMesh = new THREE.Mesh(
      new THREE.BoxGeometry(1.54, 0.04, 0.48),
      darkAnodizedMat,
    );
    flagMesh.position.set(0, 0.66, 0.24);
    flagMesh.rotation.x = -0.32;
    hoodFrameGeo.dispose();
    matteBoxGroup.add(hoodTop, hoodBot, hoodLeft, hoodRight, flagMesh);
    rigRoot.add(matteBoxGroup);
    registerExplodable(matteBoxGroup, new THREE.Vector3(0, 0, 1.38));

    // Part 10: Side Follow-Focus Gear Wheel
    const focusWheelGroup = new THREE.Group();
    focusWheelGroup.position.set(-0.88, 0.62, 1.24);
    const wheelHubGeo = new THREE.CylinderGeometry(0.28, 0.24, 0.14, 32);
    wheelHubGeo.rotateZ(Math.PI / 2);
    const wheelHub = new THREE.Mesh(wheelHubGeo, brushedAluminumMat);
    const wheelGripGeo = new THREE.TorusGeometry(0.28, 0.036, 12, 32);
    wheelGripGeo.rotateY(Math.PI / 2);
    const wheelGrip = new THREE.Mesh(wheelGripGeo, crimsonAnodizedMat);
    const armGeo = new THREE.BoxGeometry(0.48, 0.08, 0.12);
    const armMesh = new THREE.Mesh(armGeo, darkAnodizedMat);
    armMesh.position.set(0.28, -0.22, 0);
    armMesh.rotation.z = -0.65;
    focusWheelGroup.add(wheelHub, wheelGrip, armMesh);
    rigRoot.add(focusWheelGroup);
    registerExplodable(focusWheelGroup, new THREE.Vector3(-0.78, 0, 0.2));

    // Part 11 & 12: Articulated Director's 5-inch Field Monitor with Live HUD Texture
    const monitorGroup = new THREE.Group();
    monitorGroup.position.set(-0.18, 1.98, -0.68);
    monitorGroup.rotation.set(-0.22, -0.35, 0);
    const monFrameGeo = new THREE.BoxGeometry(1.18, 0.76, 0.09);
    const monFrame = new THREE.Mesh(monFrameGeo, matteCarbonMat);
    monFrame.castShadow = true;

    const monScreenGeo = new THREE.PlaneGeometry(1.06, 0.66);
    const monScreen = new THREE.Mesh(monScreenGeo, monitorScreenMat);
    monScreen.position.z = -0.048;
    monScreen.rotation.y = Math.PI; // faces rear operator camera
    const monFrontBadge = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.04, 0.02),
      crimsonAnodizedMat,
    );
    monFrontBadge.position.set(0, -0.28, 0.052);
    monitorGroup.add(monFrame, monScreen, monFrontBadge);
    rigRoot.add(monitorGroup);
    registerExplodable(monitorGroup, new THREE.Vector3(-0.35, 0.95, -0.35));

    // Warm/Cool Studio 3-Point Lighting + Crimson Rim Light
    const hemiLight = new THREE.HemisphereLight(0x8fa8d6, 0x260a0f, 0.9);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff1e0, 2.35);
    keyLight.position.set(5.5, 7.5, 5.0);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 22;
    keyLight.shadow.camera.left = -4.5;
    keyLight.shadow.camera.right = 4.5;
    keyLight.shadow.camera.top = 4.5;
    keyLight.shadow.camera.bottom = -4.5;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const crimsonRimLight = new THREE.DirectionalLight(0xff2b38, 2.6);
    crimsonRimLight.position.set(-5.2, 3.2, -4.5);
    scene.add(crimsonRimLight);

    const fillAccentLight = new THREE.PointLight(0xe51d25, 2.8, 12, 2);
    fillAccentLight.position.set(2.4, 1.4, -2.6);
    scene.add(fillAccentLight);

    // OrbitControls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...CAMERA_PRESETS.hero.target);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.enablePan = false;
    controls.minDistance = 2.6;
    controls.maxDistance = 9.5;
    controls.maxPolarAngle = Math.PI * 0.49;
    controls.update();

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Animation & On-Demand Render Loop (Software-WebGL safe via afterDraw)
    let frameId = 0;
    let disposed = false;
    let renderBusy = false;
    let renderDirty = false;
    let lastTimestamp = performance.now();

    let desiredExplode = 0;
    let currentExplode = 0;
    let transitioningCamera = false;
    _targetPos.set(...CAMERA_PRESETS.hero.pos);
    _targetLook.set(...CAMERA_PRESETS.hero.target);

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    const requestRender = () => {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = window.requestAnimationFrame((now) => {
        if (disposed) return;
        renderDirty = false;
        const dt = Math.min(0.05, Math.max(0.001, (now - lastTimestamp) / 1000));
        lastTimestamp = now;

        let needsMoreFrames = false;

        // Smoothly damp exploded view separation
        const explodeDiff = Math.abs(currentExplode - desiredExplode);
        if (explodeDiff > 0.0015) {
          currentExplode = isSoftwareGl
            ? desiredExplode
            : THREE.MathUtils.damp(currentExplode, desiredExplode, 7, dt);
          for (let i = 0; i < explodables.length; i += 1) {
            const item = explodables[i];
            item.object.position
              .copy(item.restPos)
              .addScaledVector(item.explodeOffset, currentExplode);
          }
          if (!isSoftwareGl) needsMoreFrames = true;
        }

        // Smoothly damp camera preset transitions
        if (transitioningCamera) {
          if (isSoftwareGl) {
            camera.position.copy(_targetPos);
            controls.target.copy(_targetLook);
            transitioningCamera = false;
          } else {
            const alpha = 1 - Math.exp(-6.5 * dt);
            camera.position.lerp(_targetPos, alpha);
            controls.target.lerp(_targetLook, alpha);
            if (
              camera.position.distanceTo(_targetPos) < 0.015 &&
              controls.target.distanceTo(_targetLook) < 0.015
            ) {
              camera.position.copy(_targetPos);
              controls.target.copy(_targetLook);
              transitioningCamera = false;
            } else {
              needsMoreFrames = true;
            }
          }
        }

        controls.update();
        renderer.render(scene, camera);

        const done = () => {
          renderBusy = false;
          if (needsMoreFrames || renderDirty) {
            requestRender();
          }
        };

        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    };

    const onControlsStart = () => {
      transitioningCamera = false;
    };
    const onControlsChange = () => {
      requestRender();
    };
    controls.addEventListener('start', onControlsStart);
    controls.addEventListener('change', onControlsChange);

    // Bridge React controls without tearing down WebGL
    controllerRef.current = {
      setPreset: (presetKey) => {
        const preset = CAMERA_PRESETS[presetKey];
        _targetPos.set(...preset.pos);
        _targetLook.set(...preset.target);
        transitioningCamera = true;
        requestRender();
      },
      setExplode: (amount) => {
        desiredExplode = amount;
        requestRender();
      },
      setMood: (nextMood) => {
        if (nextMood === 'crimson') {
          crimsonRimLight.color.setHex(0xff2b38);
          crimsonRimLight.intensity = 2.6;
          fillAccentLight.color.setHex(0xe51d25);
          fillAccentLight.intensity = 2.8;
          keyLight.color.setHex(0xfff1e0);
          keyLight.intensity = 2.35;
        } else {
          crimsonRimLight.color.setHex(0xc8d8ff);
          crimsonRimLight.intensity = 2.0;
          fillAccentLight.color.setHex(0xff3b3b);
          fillAccentLight.intensity = 1.1;
          keyLight.color.setHex(0xeef4ff);
          keyLight.intensity = 2.6;
        }
        requestRender();
      },
      resetView: () => {
        desiredExplode = 0;
        _targetPos.set(...CAMERA_PRESETS.hero.pos);
        _targetLook.set(...CAMERA_PRESETS.hero.target);
        transitioningCamera = true;
        requestRender();
      },
    };

    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const nextW = Math.max(300, Math.floor(entry.contentRect.width));
      const nextH = Math.max(300, Math.floor(entry.contentRect.height));
      camera.aspect = nextW / nextH;
      camera.updateProjectionMatrix();
      renderer.setSize(nextW, nextH);
      requestRender();
    });
    resizeObserver.observe(container);

    // Trigger initial paint
    requestRender();

    return () => {
      disposed = true;
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', onControlsStart);
      controls.removeEventListener('change', onControlsChange);
      controls.dispose();
      controllerRef.current = null;

      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const mesh = obj as THREE.Mesh;
          mesh.geometry?.dispose();
          if (Array.isArray(mesh.material)) {
            mesh.material.forEach((m) => m.dispose());
          } else {
            mesh.material?.dispose();
          }
        }
      });
      grainTex.dispose();
      knurlTex.dispose();
      monitorHudTex.dispose();
      shadowDiscTex.dispose();
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const handlePresetClick = (preset: CameraPresetKey) => {
    setActivePreset(preset);
    controllerRef.current?.setPreset(preset);
  };

  const handleExplodeChange = (val: number) => {
    setExplodeAmount(val);
    controllerRef.current?.setExplode(val);
  };

  const handleMoodToggle = (nextMood: LightingMood) => {
    setMood(nextMood);
    controllerRef.current?.setMood(nextMood);
  };

  const handleReset = () => {
    setActivePreset('hero');
    setExplodeAmount(0);
    setMood('crimson');
    controllerRef.current?.setMood('crimson');
    controllerRef.current?.resetView();
  };

  return (
    <div className="relative mt-14 overflow-hidden rounded-3xl border border-[#ff3a3a]/28 bg-[#090305]">
      {/* Minimal Top-Left Spec Label (solid rgba, zero backdrop-filter over WebGL) */}
      <div className="pointer-events-none absolute left-4 top-4 z-10 rounded-xl border border-[#ff3a3a]/25 bg-[#0e0406]/90 px-3.5 py-2 sm:left-5 sm:top-5">
        <p className="text-[11px] font-semibold tracking-[0.18em] text-[#ff5a5a] uppercase">
          Interactive 3D Studio Rig
        </p>
        <p className="font-display text-sm font-bold text-[#f7f4f4]">
          Anamorphic Cinema Camera · Drag to Orbit
        </p>
      </div>

      {/* Dedicated Isolated WebGL Canvas Mount */}
      <div
        ref={mountRef}
        data-testid="cinema-rig-3d-canvas"
        data-preset={activePreset}
        data-mood={mood}
        className="h-[460px] w-full cursor-grab active:cursor-grabbing sm:h-[520px]"
      />

      {/* Compact Collapsible Bottom Control Dock (solid rgba, no backdrop-filter) */}
      <div className="pointer-events-none absolute inset-x-0 bottom-3 z-10 flex flex-col items-center px-3">
        <button
          type="button"
          onClick={() => setDockCollapsed((prev) => !prev)}
          aria-expanded={!dockCollapsed}
          className="pointer-events-auto mb-1.5 inline-flex items-center gap-1.5 rounded-full border border-[#ff3a3a]/30 bg-[#120507]/95 px-3 py-1 text-[11px] font-semibold text-[#e6d7d8] transition-colors hover:border-[#ff3b3b]/60 hover:text-white"
        >
          {dockCollapsed ? (
            <>
              <ChevronUp className="h-3.5 w-3.5 text-[#ff3b3b]" />
              Show Rig Controls
            </>
          ) : (
            <>
              <ChevronDown className="h-3.5 w-3.5 text-[#ff3b3b]" />
              Hide Rig Controls
            </>
          )}
        </button>

        {!dockCollapsed && (
          <div className="pointer-events-auto flex w-full max-w-[900px] flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-[#ff3a3a]/30 bg-[#110508]/95 px-3.5 py-2 shadow-[0_12px_32px_rgba(0,0,0,0.65)] lg:flex-nowrap">
            {/* Camera Presets */}
            <div className="flex flex-wrap items-center gap-1.5">
              {(Object.keys(CAMERA_PRESETS) as CameraPresetKey[]).map((key) => {
                const isActive = activePreset === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => handlePresetClick(key)}
                    className={`min-h-[32px] rounded-lg px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap transition-colors ${
                      isActive
                        ? 'bg-[#e51d25] text-white'
                        : 'bg-[#1d0b0e] text-[#cbbbbe] hover:bg-[#2b1015] hover:text-white'
                    }`}
                  >
                    {CAMERA_PRESETS[key].label}
                  </button>
                );
              })}
            </div>

            {/* Exploded Assembly Slider */}
            <label className="flex shrink-0 items-center gap-2 text-[11px] font-medium text-[#d8c8c9]">
              <span className="whitespace-nowrap">Explode</span>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={explodeAmount}
                aria-label="Explode 3D camera rig parts"
                onChange={(e) => handleExplodeChange(Number(e.target.value))}
                className="h-1.5 w-20 cursor-pointer accent-[#ff3b3b]"
              />
            </label>

            {/* Lighting Mood & Reset */}
            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={() => handleMoodToggle('crimson')}
                className={`min-h-[32px] rounded-lg px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap transition-colors ${
                  mood === 'crimson'
                    ? 'bg-[#e51d25] text-white'
                    : 'bg-[#1d0b0e] text-[#cbbbbe] hover:text-white'
                }`}
              >
                Crimson Rim
              </button>
              <button
                type="button"
                onClick={() => handleMoodToggle('noir')}
                className={`min-h-[32px] rounded-lg px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap transition-colors ${
                  mood === 'noir'
                    ? 'bg-[#e51d25] text-white'
                    : 'bg-[#1d0b0e] text-[#cbbbbe] hover:text-white'
                }`}
              >
                Noir Studio
              </button>
              <button
                type="button"
                onClick={handleReset}
                aria-label="Reset 3D camera view"
                className="inline-flex h-[32px] w-[32px] items-center justify-center rounded-lg bg-[#1d0b0e] text-[#e7d8d9] transition-colors hover:bg-[#2b1015] hover:text-white"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
