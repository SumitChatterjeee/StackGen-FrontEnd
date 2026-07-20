import { useEffect, useRef } from "react";
import * as THREE from "three";

// ── Vivid Dala palette ────────────────────────────────────────────────────────
const COLORS = [
  0x8052ff, // Electric Iris — violet
  0x9d6fff, // light violet
  0xb993ff, // pale violet
  0xffb829, // Saffron Spark — amber
  0xffd060, // light amber
  0x15846e, // Deep Verdant — teal
  0x00d4aa, // bright teal
  0xff52d9, // magenta
  0xff80e8, // light magenta
  0x52a8ff, // sky blue
  0x7dd3fc, // light blue
  0xa855f7, // purple
  0x06b6d4, // cyan
  0x22d3ee, // light cyan
  0xe879f9, // fuchsia
];

// ── Brain shape in 3D: a point cloud that looks like a brain ─────────────────
// Uses polar noise sampling to produce an organic brain-like morphology
function generateBrainPoints(count) {
  const points = [];

  // Two main lobes (left and right hemisphere), slightly offset
  const lobes = [
    { cx: -0.3, cy: 0.0, cz: 0.0, rx: 0.85, ry: 0.95, rz: 0.75 },
    { cx:  0.3, cy: 0.0, cz: 0.0, rx: 0.85, ry: 0.95, rz: 0.75 },
  ];

  let attempts = 0;
  while (points.length < count && attempts < count * 20) {
    attempts++;

    // Pick a lobe
    const lobe = lobes[Math.floor(Math.random() * lobes.length)];

    // Sample spherically within the lobe
    const theta = Math.random() * Math.PI * 2;
    const phi   = Math.acos(2 * Math.random() - 1);
    const r     = Math.cbrt(Math.random()); // cube-root for uniform volume

    const nx = Math.sin(phi) * Math.cos(theta);
    const ny = Math.cos(phi);
    const nz = Math.sin(phi) * Math.sin(theta);

    let x = lobe.cx + nx * lobe.rx * r;
    let y = lobe.cy + ny * lobe.ry * r;
    let z = lobe.cz + nz * lobe.rz * r;

    // Add organic noise bumps (gyri/sulci effect)
    const bumpScale = 0.12;
    x += Math.sin(y * 6.2 + z * 3.1) * bumpScale;
    y += Math.sin(x * 5.7 + z * 4.3) * bumpScale;
    z += Math.sin(x * 4.1 + y * 7.2) * bumpScale;

    // Exclude the sulcus gap (interhemispheric fissure)
    // — vertical slit between the hemispheres near the top
    if (Math.abs(x) < 0.1 && y > 0.1) continue;

    // Clip the flat bottom (brain stem area)
    if (y < -0.85) continue;

    points.push(new THREE.Vector3(x, y, z));
  }

  return points;
}

// ── React component ───────────────────────────────────────────────────────────
export default function ConstellationBackground() {
  const mountRef = useRef(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    // ── Scene setup ────────────────────────────────────────────────────────
    const scene    = new THREE.Scene();
    scene.background = new THREE.Color(0x000000);

    const camera = new THREE.PerspectiveCamera(
      55,
      mount.clientWidth / mount.clientHeight,
      0.1,
      100
    );
    camera.position.set(0, 0, 4.2);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    mount.appendChild(renderer.domElement);

    // ── Build brain particle mesh ──────────────────────────────────────────
    const PARTICLE_COUNT = 4000;
    const brainPoints = generateBrainPoints(PARTICLE_COUNT);

    // We use a BufferGeometry + one InstancedMesh of tiny tetrahedra
    // to get the actual 3D pyramid look from the Dala site
    const geo = new THREE.TetrahedronGeometry(0.018, 0); // tiny pyramid

    // Create materials for each color
    const instancedMesh = new THREE.InstancedMesh(
      geo,
      new THREE.MeshBasicMaterial({ color: 0xffffff, wireframe: true }),
      brainPoints.length
    );
    instancedMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);

    // Assign individual instance colors and random rotations
    const dummy   = new THREE.Object3D();
    const color   = new THREE.Color();
    const initialRotations = [];
    const rotSpeeds       = [];
    const driftPhases     = [];
    const driftAmps       = [];
    const driftSpeeds     = [];
    const originalPositions = [];

    // Scale the brain to fill the viewport nicely
    const SCALE = 1.65;

    for (let i = 0; i < brainPoints.length; i++) {
      const p = brainPoints[i];
      originalPositions.push(p.clone().multiplyScalar(SCALE));

      dummy.position.copy(p).multiplyScalar(SCALE);
      dummy.rotation.set(
        Math.random() * Math.PI * 2,
        Math.random() * Math.PI * 2,
        Math.random() * Math.PI * 2
      );
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      instancedMesh.setMatrixAt(i, dummy.matrix);

      // Random color from palette
      const c = COLORS[Math.floor(Math.random() * COLORS.length)];
      color.set(c);
      instancedMesh.setColorAt(i, color);

      initialRotations.push([
        Math.random() * Math.PI * 2,
        Math.random() * Math.PI * 2,
        Math.random() * Math.PI * 2,
      ]);
      rotSpeeds.push([
        (Math.random() - 0.5) * 0.012,
        (Math.random() - 0.5) * 0.012,
        (Math.random() - 0.5) * 0.009,
      ]);
      driftPhases.push([Math.random() * Math.PI * 2, Math.random() * Math.PI * 2]);
      driftAmps.push(0.008 + Math.random() * 0.022);
      driftSpeeds.push(0.0008 + Math.random() * 0.0015);
    }

    instancedMesh.instanceMatrix.needsUpdate = true;
    if (instancedMesh.instanceColor) instancedMesh.instanceColor.needsUpdate = true;
    scene.add(instancedMesh);

    // ── Ambient scattered particles outside the brain ──────────────────────
    const ambientCount  = 280;
    const ambientGeo    = new THREE.TetrahedronGeometry(0.012, 0);
    const ambientMesh   = new THREE.InstancedMesh(
      ambientGeo,
      new THREE.MeshBasicMaterial({ wireframe: true }),
      ambientCount
    );
    const ambientData = [];

    for (let i = 0; i < ambientCount; i++) {
      const ax = (Math.random() - 0.5) * 7;
      const ay = (Math.random() - 0.5) * 5;
      const az = (Math.random() - 0.5) * 3 - 1;

      dummy.position.set(ax, ay, az);
      dummy.rotation.set(
        Math.random() * Math.PI * 2,
        Math.random() * Math.PI * 2,
        Math.random() * Math.PI * 2
      );
      dummy.scale.setScalar(0.4 + Math.random() * 0.8);
      dummy.updateMatrix();
      ambientMesh.setMatrixAt(i, dummy.matrix);

      const c = COLORS[Math.floor(Math.random() * COLORS.length)];
      color.set(c);
      ambientMesh.setColorAt(i, color);

      ambientData.push({
        pos: new THREE.Vector3(ax, ay, az),
        rx: Math.random() * Math.PI * 2,
        ry: Math.random() * Math.PI * 2,
        rz: Math.random() * Math.PI * 2,
        rvx: (Math.random() - 0.5) * 0.006,
        rvy: (Math.random() - 0.5) * 0.006,
        rvz: (Math.random() - 0.5) * 0.004,
        vx: (Math.random() - 0.5) * 0.002,
        vy: (Math.random() - 0.5) * 0.001,
        scale: 0.4 + Math.random() * 0.8,
        alpha: 0.25 + Math.random() * 0.35,
      });
    }
    ambientMesh.instanceMatrix.needsUpdate = true;
    if (ambientMesh.instanceColor) ambientMesh.instanceColor.needsUpdate = true;
    scene.add(ambientMesh);

    // ── Slow rotation of the entire brain ──────────────────────────────────
    let autoRotY = 0;
    let autoRotX = 0;

    // ── Animation loop ─────────────────────────────────────────────────────
    let animId;
    let t = 0;

    function animate() {
      animId = requestAnimationFrame(animate);
      t += 0.01;

      // Gentle auto-rotation of the brain group
      autoRotY += 0.0015;
      autoRotX = Math.sin(t * 0.08) * 0.12;
      instancedMesh.rotation.y = autoRotY;
      instancedMesh.rotation.x = autoRotX;

      // Update each brain particle (drift + spin)
      for (let i = 0; i < brainPoints.length; i++) {
        const orig = originalPositions[i];
        const ph   = driftPhases[i];
        const amp  = driftAmps[i];
        const spd  = driftSpeeds[i];
        const rots = initialRotations[i];
        const rsps = rotSpeeds[i];

        dummy.position.set(
          orig.x + Math.sin(t * spd + ph[0]) * amp,
          orig.y + Math.cos(t * spd * 0.8 + ph[1]) * amp * 0.6,
          orig.z + Math.sin(t * spd * 1.1 + ph[0] + 1) * amp * 0.4
        );

        rots[0] += rsps[0];
        rots[1] += rsps[1];
        rots[2] += rsps[2];
        dummy.rotation.set(rots[0], rots[1], rots[2]);
        dummy.scale.setScalar(1);
        dummy.updateMatrix();
        instancedMesh.setMatrixAt(i, dummy.matrix);
      }
      instancedMesh.instanceMatrix.needsUpdate = true;

      // Animate ambient particles
      for (let i = 0; i < ambientCount; i++) {
        const d = ambientData[i];
        d.rx += d.rvx;
        d.ry += d.rvy;
        d.rz += d.rvz;
        d.pos.x += d.vx;
        d.pos.y += d.vy;

        // Wrap
        if (d.pos.x > 4)  d.pos.x = -4;
        if (d.pos.x < -4) d.pos.x =  4;
        if (d.pos.y > 3)  d.pos.y = -3;
        if (d.pos.y < -3) d.pos.y =  3;

        dummy.position.copy(d.pos);
        dummy.rotation.set(d.rx, d.ry, d.rz);
        dummy.scale.setScalar(d.scale);
        dummy.updateMatrix();
        ambientMesh.setMatrixAt(i, dummy.matrix);
      }
      ambientMesh.instanceMatrix.needsUpdate = true;

      renderer.render(scene, camera);
    }

    animate();

    // ── Resize handler ─────────────────────────────────────────────────────
    function onResize() {
      if (!mount) return;
      const w = mount.clientWidth;
      const h = mount.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    }
    const ro = new ResizeObserver(onResize);
    ro.observe(mount);

    // ── Cleanup ────────────────────────────────────────────────────────────
    return () => {
      cancelAnimationFrame(animId);
      ro.disconnect();
      renderer.dispose();
      geo.dispose();
      ambientGeo.dispose();
      if (mount.contains(renderer.domElement)) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      className="absolute inset-0 w-full h-full"
      style={{ display: "block" }}
    />
  );
}
