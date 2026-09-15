"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { Play, Pause, RotateCcw, Sliders, Sparkles } from "lucide-react";
import { sounds } from "@/lib/sound-effects";
import { LatexRenderer } from "@/components/ui/LatexRenderer";

export function PhysicsLabCanvas() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [mode, setMode] = useState<"gravity" | "wave">("gravity");
  const [gravityG, setGravityG] = useState(1.0);
  const [orbitSpeed, setOrbitSpeed] = useState(1.0);
  const [waveFrequency, setWaveFrequency] = useState(2.0);

  const sceneRef = useRef<THREE.Scene | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const animationFrameRef = useRef<number | null>(null);

  // Gravity mode objects
  const planetsGroupRef = useRef<THREE.Group | null>(null);
  const wavePointsRef = useRef<THREE.Points | null>(null);

  const isDragging = useRef(false);
  const previousMousePosition = useRef({ x: 0, y: 0 });

  useEffect(() => {
    if (!containerRef.current) return;
    const container = containerRef.current;
    const width = container.clientWidth;
    const height = container.clientHeight || 450;

    const scene = new THREE.Scene();
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.set(0, 15, 25);
    camera.lookAt(0, 0, 0);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    rendererRef.current = renderer;

    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    // Light
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.2);
    scene.add(ambientLight);

    const sunLight = new THREE.PointLight(0xffb703, 3, 100);
    sunLight.position.set(0, 0, 0);
    scene.add(sunLight);

    // Build Current Mode
    if (mode === "gravity") {
      setupGravityScene(scene);
    } else {
      setupWaveScene(scene);
    }

    // Mouse drag rotation
    const handleMouseDown = (e: MouseEvent) => {
      isDragging.current = true;
      previousMousePosition.current = { x: e.clientX, y: e.clientY };
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging.current || !sceneRef.current) return;
      const deltaX = e.clientX - previousMousePosition.current.x;
      const deltaY = e.clientY - previousMousePosition.current.y;

      sceneRef.current.rotation.y += deltaX * 0.008;
      sceneRef.current.rotation.x += deltaY * 0.008;

      previousMousePosition.current = { x: e.clientX, y: e.clientY };
    };

    const handleMouseUp = () => {
      isDragging.current = false;
    };

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      if (!cameraRef.current) return;
      cameraRef.current.position.z = THREE.MathUtils.clamp(
        cameraRef.current.position.z + e.deltaY * 0.02,
        8,
        50
      );
    };

    container.addEventListener("mousedown", handleMouseDown);
    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);
    container.addEventListener("wheel", handleWheel, { passive: false });

    // Animation Loop
    let clock = new THREE.Clock();
    const animate = () => {
      const delta = clock.getDelta();
      const elapsed = clock.getElapsedTime();
      animationFrameRef.current = requestAnimationFrame(animate);

      if (isPlaying) {
        if (mode === "gravity" && planetsGroupRef.current) {
          planetsGroupRef.current.children.forEach((child) => {
            if ((child as any).userData?.orbit) {
              const data = (child as any).userData.orbit;
              data.angle += delta * data.speed * orbitSpeed * gravityG;
              child.position.x = Math.cos(data.angle) * data.semiMajor;
              child.position.z = Math.sin(data.angle) * data.semiMinor;
            }
          });
        } else if (mode === "wave" && wavePointsRef.current) {
          const positions = wavePointsRef.current.geometry.attributes.position.array as Float32Array;
          let idx = 0;
          for (let i = 0; i < 40; i++) {
            for (let j = 0; j < 40; j++) {
              const x = (i - 20) * 0.5;
              const z = (j - 20) * 0.5;
              const dist = Math.sqrt(x * x + z * z);
              positions[idx + 1] = Math.sin(dist * waveFrequency - elapsed * 4) * Math.exp(-dist * 0.08) * 1.5;
              idx += 3;
            }
          }
          wavePointsRef.current.geometry.attributes.position.needsUpdate = true;
        }
      }

      renderer.render(scene, camera);
    };

    animate();

    const handleResize = () => {
      if (!container || !renderer || !camera) return;
      const w = container.clientWidth;
      const h = container.clientHeight || 450;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener("resize", handleResize);

    return () => {
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
      container.removeEventListener("mousedown", handleMouseDown);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
      container.removeEventListener("wheel", handleWheel);
      window.removeEventListener("resize", handleResize);
      renderer.dispose();
    };
  }, [mode]);

  const setupGravityScene = (scene: THREE.Scene) => {
    // Clear
    while (scene.children.length > 0) scene.remove(scene.children[0]);

    const ambientLight = new THREE.AmbientLight(0xffffff, 1.2);
    scene.add(ambientLight);

    // Central Star (Sun)
    const sunMat = new THREE.MeshStandardMaterial({
      color: 0xffb703,
      emissive: 0xff8800,
      emissiveIntensity: 1.2,
      roughness: 0.1,
    });
    const sun = new THREE.Mesh(new THREE.SphereGeometry(1.6, 32, 32), sunMat);
    scene.add(sun);

    // Planets Group
    const planetsGroup = new THREE.Group();
    scene.add(planetsGroup);
    planetsGroupRef.current = planetsGroup;

    const planets = [
      { name: "Inner Terrestrial", radius: 0.35, color: 0x00f0ff, semiMajor: 4.5, semiMinor: 4.2, speed: 1.8 },
      { name: "Atmospheric Habitable", radius: 0.5, color: 0x10b981, semiMajor: 7.5, semiMinor: 7.0, speed: 1.2 },
      { name: "Ringed Gas Giant", radius: 0.9, color: 0xbf00ff, semiMajor: 12.0, semiMinor: 11.0, speed: 0.7 },
      { name: "Outer Ice Dwarf", radius: 0.4, color: 0xff007f, semiMajor: 16.0, semiMinor: 14.5, speed: 0.45 },
    ];

    planets.forEach((p) => {
      // Orbit Ring
      const orbitCurve = new THREE.EllipseCurve(0, 0, p.semiMajor, p.semiMinor, 0, 2 * Math.PI, false, 0);
      const points = orbitCurve.getPoints(64);
      const orbitGeo = new THREE.BufferGeometry().setFromPoints(
        points.map((pt) => new THREE.Vector3(pt.x, 0, pt.y))
      );
      const orbitLine = new THREE.Line(
        orbitGeo,
        new THREE.LineBasicMaterial({ color: p.color, transparent: true, opacity: 0.35 })
      );
      scene.add(orbitLine);

      // Planet Sphere
      const pMesh = new THREE.Mesh(
        new THREE.SphereGeometry(p.radius, 24, 24),
        new THREE.MeshStandardMaterial({ color: p.color, roughness: 0.3, metalness: 0.2 })
      );

      (pMesh as any).userData = {
        orbit: {
          semiMajor: p.semiMajor,
          semiMinor: p.semiMinor,
          angle: Math.random() * Math.PI * 2,
          speed: p.speed,
        },
      };

      planetsGroup.add(pMesh);
    });
  };

  const setupWaveScene = (scene: THREE.Scene) => {
    while (scene.children.length > 0) scene.remove(scene.children[0]);

    const ambientLight = new THREE.AmbientLight(0xffffff, 1.2);
    scene.add(ambientLight);

    const countX = 40;
    const countZ = 40;
    const total = countX * countZ;
    const positions = new Float32Array(total * 3);
    const colors = new Float32Array(total * 3);

    const c1 = new THREE.Color(0x00f0ff);
    const c2 = new THREE.Color(0xbf00ff);

    let idx = 0;
    for (let i = 0; i < countX; i++) {
      for (let j = 0; j < countZ; j++) {
        const x = (i - 20) * 0.5;
        const z = (j - 20) * 0.5;
        positions[idx] = x;
        positions[idx + 1] = 0;
        positions[idx + 2] = z;

        const ratio = (i + j) / (countX + countZ);
        const col = c1.clone().lerp(c2, ratio);
        colors[idx] = col.r;
        colors[idx + 1] = col.g;
        colors[idx + 2] = col.b;

        idx += 3;
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));

    const mat = new THREE.PointsMaterial({
      size: 0.25,
      vertexColors: true,
      transparent: true,
      opacity: 0.9,
    });

    const wavePoints = new THREE.Points(geo, mat);
    scene.add(wavePoints);
    wavePointsRef.current = wavePoints;
  };

  return (
    <div className="flex flex-col h-full rounded-2xl overflow-hidden bg-slate-950/80 border border-emerald-500/20 backdrop-blur-xl relative">
      <div
        ref={containerRef}
        className="w-full h-[460px] cursor-grab active:cursor-grabbing relative flex items-center justify-center select-none"
      >
        {/* Info Overlay */}
        <div className="absolute top-4 left-4 z-10 flex flex-col gap-1.5 pointer-events-none">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900/90 border border-white/10 backdrop-blur-md">
            <span className="font-bold text-sm text-white">
              {mode === "gravity" ? "Keplerian Gravitational Field" : "2D Wave Interference Grid"}
            </span>
          </div>

          <div className="text-[11px] font-mono text-slate-400 bg-slate-900/80 px-2.5 py-1 rounded-lg border border-white/5 backdrop-blur-sm">
            {mode === "gravity" ? (
              <LatexRenderer latex="F_g = G \frac{m_1 m_2}{r^2} \implies T^2 \propto a^3" />
            ) : (
              <LatexRenderer latex="\psi(r, t) = A e^{-\alpha r} \sin(k r - \omega t)" />
            )}
          </div>
        </div>

        {/* Top Right Controls */}
        <div className="absolute top-4 right-4 z-10 flex items-center gap-1.5 bg-slate-900/80 p-1.5 rounded-xl border border-white/10 backdrop-blur-md">
          <button
            onClick={() => {
              sounds.playClick();
              setIsPlaying(!isPlaying);
            }}
            className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
          >
            {isPlaying ? <Pause className="w-4 h-4 text-emerald-400" /> : <Play className="w-4 h-4 text-cyan-400" />}
          </button>
        </div>

        <div className="absolute bottom-3 text-center w-full pointer-events-none text-[11px] font-mono text-slate-500">
          ✦ Drag to rotate orbital plane • Scroll to zoom
        </div>
      </div>

      {/* Physics Sandbox Controls */}
      <div className="p-4 border-t border-white/10 bg-slate-900/60 flex flex-wrap items-center justify-between gap-4">
        {/* Mode Toggle */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              sounds.playClick();
              setMode("gravity");
            }}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all border ${
              mode === "gravity"
                ? "bg-emerald-500/20 text-emerald-300 border-emerald-400 shadow-neon-emerald"
                : "bg-slate-800 text-slate-400 border-white/10"
            }`}
          >
            N-Body Gravitational Orbits
          </button>
          <button
            onClick={() => {
              sounds.playClick();
              setMode("wave");
            }}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all border ${
              mode === "wave"
                ? "bg-cyan-500/20 text-cyan-300 border-cyan-400 shadow-neon-cyan"
                : "bg-slate-800 text-slate-400 border-white/10"
            }`}
          >
            Wave Propagation Grid
          </button>
        </div>

        {/* Sliders */}
        <div className="flex items-center gap-4 text-xs font-mono text-slate-400">
          {mode === "gravity" ? (
            <>
              <div className="flex items-center gap-2">
                <span>G Constant:</span>
                <input
                  type="range"
                  min="0.2"
                  max="2.5"
                  step="0.1"
                  value={gravityG}
                  onChange={(e) => setGravityG(parseFloat(e.target.value))}
                  className="w-20 accent-emerald-400 cursor-pointer"
                />
                <span className="text-emerald-400 w-8">{gravityG}x</span>
              </div>
            </>
          ) : (
            <>
              <div className="flex items-center gap-2">
                <span>Frequency (ω):</span>
                <input
                  type="range"
                  min="0.5"
                  max="5.0"
                  step="0.2"
                  value={waveFrequency}
                  onChange={(e) => setWaveFrequency(parseFloat(e.target.value))}
                  className="w-20 accent-cyan-400 cursor-pointer"
                />
                <span className="text-cyan-400 w-8">{waveFrequency}</span>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
