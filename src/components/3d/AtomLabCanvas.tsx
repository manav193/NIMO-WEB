"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { AtomElement } from "@/types";
import { DEMO_ELEMENTS } from "@/lib/demo-data";
import { Play, Pause, RotateCcw, Info, Sparkles, ZoomIn, ZoomOut } from "lucide-react";
import { sounds } from "@/lib/sound-effects";

interface AtomLabCanvasProps {
  initialElement?: AtomElement;
  onElementChange?: (element: AtomElement) => void;
}

export function AtomLabCanvas({
  initialElement = DEMO_ELEMENTS[1], // Carbon by default
  onElementChange,
}: AtomLabCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [selectedElement, setSelectedElement] = useState<AtomElement>(initialElement);
  const [isPlaying, setIsPlaying] = useState(true);
  const [speed, setSpeed] = useState(1);
  const [showLabels, setShowLabels] = useState(true);

  const sceneRef = useRef<THREE.Scene | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const electronsGroupRef = useRef<THREE.Group | null>(null);
  const nucleusGroupRef = useRef<THREE.Group | null>(null);
  const orbitLinesGroupRef = useRef<THREE.Group | null>(null);
  const animationFrameRef = useRef<number | null>(null);

  // Mouse interaction state
  const isDragging = useRef(false);
  const previousMousePosition = useRef({ x: 0, y: 0 });

  // Initialize Three.js Scene
  useEffect(() => {
    if (!containerRef.current) return;
    const container = containerRef.current;
    const width = container.clientWidth;
    const height = container.clientHeight || 450;

    // Scene
    const scene = new THREE.Scene();
    sceneRef.current = scene;

    // Camera
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.set(0, 8, 22);
    camera.lookAt(0, 0, 0);
    cameraRef.current = camera;

    // Renderer with antialias and alpha
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    rendererRef.current = renderer;

    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    // Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.2);
    scene.add(ambientLight);

    const pointLight1 = new THREE.PointLight(0x00f0ff, 2.5, 50);
    pointLight1.position.set(10, 15, 10);
    scene.add(pointLight1);

    const pointLight2 = new THREE.PointLight(0xbf00ff, 2.5, 50);
    pointLight2.position.set(-10, -15, -10);
    scene.add(pointLight2);

    // Groups
    const nucleusGroup = new THREE.Group();
    const electronsGroup = new THREE.Group();
    const orbitLinesGroup = new THREE.Group();
    scene.add(nucleusGroup);
    scene.add(electronsGroup);
    scene.add(orbitLinesGroup);

    nucleusGroupRef.current = nucleusGroup;
    electronsGroupRef.current = electronsGroup;
    orbitLinesGroupRef.current = orbitLinesGroup;

    // Build initial Atom
    rebuildAtom(selectedElement);

    // Mouse Controls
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
        45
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
      animationFrameRef.current = requestAnimationFrame(animate);

      if (isPlaying) {
        // Rotate nucleus slowly
        if (nucleusGroupRef.current) {
          nucleusGroupRef.current.rotation.y += delta * 0.4 * speed;
          nucleusGroupRef.current.rotation.x += delta * 0.2 * speed;
        }

        // Animate individual electrons along their orbits
        if (electronsGroupRef.current) {
          electronsGroupRef.current.children.forEach((child) => {
            if ((child as any).userData?.orbitData) {
              const data = (child as any).userData.orbitData;
              data.angle += delta * data.speed * speed;

              const x = Math.cos(data.angle) * data.radius;
              const z = Math.sin(data.angle) * data.radius;

              // Apply orbital inclination tilt
              const tiltedPos = new THREE.Vector3(x, 0, z);
              tiltedPos.applyEuler(data.rotationEuler);

              child.position.copy(tiltedPos);
            }
          });
        }
      }

      renderer.render(scene, camera);
    };

    animate();

    // Resize Handler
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
  }, []);

  // Rebuild the 3D atom model when element changes
  const rebuildAtom = (element: AtomElement) => {
    if (!sceneRef.current || !nucleusGroupRef.current || !electronsGroupRef.current || !orbitLinesGroupRef.current)
      return;

    const nucleusGroup = nucleusGroupRef.current;
    const electronsGroup = electronsGroupRef.current;
    const orbitLinesGroup = orbitLinesGroupRef.current;

    // Clear previous geometries
    while (nucleusGroup.children.length > 0) nucleusGroup.remove(nucleusGroup.children[0]);
    while (electronsGroup.children.length > 0) electronsGroup.remove(electronsGroup.children[0]);
    while (orbitLinesGroup.children.length > 0) orbitLinesGroup.remove(orbitLinesGroup.children[0]);

    // 1. Build Nucleus (Protons & Neutrons sphere cluster)
    const protons = element.atomicNumber;
    const neutrons = Math.max(0, element.massNumber - element.atomicNumber);
    const totalNucleons = Math.min(protons + neutrons, 40); // Cap visual nucleons for performance

    const protonMat = new THREE.MeshStandardMaterial({
      color: 0xff0055,
      emissive: 0x990022,
      roughness: 0.3,
      metalness: 0.4,
    });
    const neutronMat = new THREE.MeshStandardMaterial({
      color: 0x4f46e5,
      emissive: 0x221c88,
      roughness: 0.3,
      metalness: 0.4,
    });

    const sphereGeo = new THREE.SphereGeometry(0.35, 16, 16);

    for (let i = 0; i < totalNucleons; i++) {
      const isProton = i % 2 === 0;
      const mesh = new THREE.Mesh(sphereGeo, isProton ? protonMat : neutronMat);

      // Fibonacci sphere packing for spherical nucleus cluster
      const phi = Math.acos(-1 + (2 * i) / totalNucleons);
      const theta = Math.sqrt(totalNucleons * Math.PI) * phi;
      const radius = 0.5 + Math.cbrt(totalNucleons) * 0.28;

      mesh.position.set(
        radius * Math.cos(theta) * Math.sin(phi),
        radius * Math.sin(theta) * Math.sin(phi),
        radius * Math.cos(phi)
      );
      nucleusGroup.add(mesh);
    }

    // 2. Build Electron Shells & Orbit Lines
    const baseRadius = 3.5;
    const shellColors = [0x00f0ff, 0x10b981, 0xffb703, 0xbf00ff, 0xff007f];

    const electronGeo = new THREE.SphereGeometry(0.22, 16, 16);

    element.electronConfiguration.forEach((count, shellIndex) => {
      const shellRadius = baseRadius + shellIndex * 2.6;
      const color = shellColors[shellIndex % shellColors.length];

      // Orbit Line Ring
      const orbitGeo = new THREE.RingGeometry(shellRadius - 0.02, shellRadius + 0.02, 64);
      const orbitMat = new THREE.MeshBasicMaterial({
        color: color,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.25,
      });

      // Distinct tilt angles per shell for realistic 3D atomic orbital planes
      const tiltX = (shellIndex * 0.45) % Math.PI;
      const tiltZ = (shellIndex * 0.6) % Math.PI;
      const rotationEuler = new THREE.Euler(tiltX, 0, tiltZ);

      const orbitMesh = new THREE.Mesh(orbitGeo, orbitMat);
      orbitMesh.rotation.x = Math.PI / 2;
      orbitMesh.rotation.copy(rotationEuler);
      orbitLinesGroup.add(orbitMesh);

      // Electrons along this shell
      const electronMat = new THREE.MeshStandardMaterial({
        color: color,
        emissive: color,
        emissiveIntensity: 0.8,
        roughness: 0.1,
      });

      for (let j = 0; j < count; j++) {
        const initialAngle = (j / count) * Math.PI * 2;
        const electronMesh = new THREE.Mesh(electronGeo, electronMat);

        (electronMesh as any).userData = {
          orbitData: {
            radius: shellRadius,
            angle: initialAngle,
            speed: (1.5 / (shellIndex + 1)) * (shellIndex % 2 === 0 ? 1 : -1),
            rotationEuler: rotationEuler,
          },
        };

        electronsGroup.add(electronMesh);
      }
    });
  };

  const handleSelectElement = (elem: AtomElement) => {
    sounds.playClick();
    setSelectedElement(elem);
    rebuildAtom(elem);
    if (onElementChange) onElementChange(elem);
  };

  const resetCamera = () => {
    sounds.playClick();
    if (cameraRef.current && sceneRef.current) {
      cameraRef.current.position.set(0, 8, 22);
      cameraRef.current.lookAt(0, 0, 0);
      sceneRef.current.rotation.set(0, 0, 0);
    }
  };

  return (
    <div className="flex flex-col h-full rounded-2xl overflow-hidden bg-slate-950/80 border border-cyan-500/20 backdrop-blur-xl relative">
      {/* 3D WebGL Canvas Viewport */}
      <div
        ref={containerRef}
        className="w-full h-[460px] cursor-grab active:cursor-grabbing relative flex items-center justify-center select-none"
      >
        {/* Overlay Badges */}
        <div className="absolute top-4 left-4 z-10 flex flex-col gap-1.5 pointer-events-none">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900/90 border border-white/10 backdrop-blur-md">
            <span
              style={{ backgroundColor: selectedElement.color }}
              className="w-3 h-3 rounded-full shadow-[0_0_10px_currentColor]"
            />
            <span className="font-bold text-sm text-white">{selectedElement.name}</span>
            <span className="font-mono text-xs text-cyan-400 bg-cyan-950/80 px-1.5 py-0.5 rounded border border-cyan-500/30">
              Z = {selectedElement.atomicNumber}
            </span>
          </div>

          <div className="text-[11px] font-mono text-slate-400 bg-slate-900/80 px-2.5 py-1 rounded-lg border border-white/5 backdrop-blur-sm">
            Shells (K, L, M, N): [{selectedElement.electronConfiguration.join(", ")}]
          </div>
        </div>

        {/* Top Right Canvas Controls */}
        <div className="absolute top-4 right-4 z-10 flex items-center gap-1.5 bg-slate-900/80 p-1.5 rounded-xl border border-white/10 backdrop-blur-md">
          <button
            onClick={() => {
              sounds.playClick();
              setIsPlaying(!isPlaying);
            }}
            className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
            title={isPlaying ? "Pause Orbits" : "Play Orbits"}
          >
            {isPlaying ? <Pause className="w-4 h-4 text-cyan-400" /> : <Play className="w-4 h-4 text-emerald-400" />}
          </button>
          <button
            onClick={resetCamera}
            className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
            title="Reset 3D View"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>

        {/* Bottom Hint */}
        <div className="absolute bottom-3 text-center w-full pointer-events-none text-[11px] font-mono text-slate-500">
          ✦ Drag to rotate in 3D • Scroll to zoom • Click element presets below
        </div>
      </div>

      {/* Element Selector Tray & Quantum Details */}
      <div className="p-4 border-t border-white/10 bg-slate-900/60 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        {/* Preset Elements */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider mr-1">
            Elements:
          </span>
          {DEMO_ELEMENTS.map((elem) => {
            const isSelected = selectedElement.symbol === elem.symbol;
            return (
              <button
                key={elem.symbol}
                onClick={() => handleSelectElement(elem)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 border ${
                  isSelected
                    ? "bg-cyan-500/20 text-cyan-300 border-cyan-400 shadow-neon-cyan scale-105"
                    : "bg-slate-800/80 text-slate-300 border-white/10 hover:border-cyan-500/40 hover:bg-slate-800"
                }`}
              >
                <span className="font-mono text-[11px] text-slate-400">{elem.atomicNumber}</span>
                <span>{elem.symbol}</span>
                <span className="hidden sm:inline text-[10px] font-normal text-slate-400">
                  ({elem.name})
                </span>
              </button>
            );
          })}
        </div>

        {/* Orbit Speed Slider */}
        <div className="flex items-center gap-3 w-full md:w-auto">
          <span className="text-xs font-mono text-slate-400 shrink-0">Orbital Speed:</span>
          <input
            type="range"
            min="0.2"
            max="3"
            step="0.1"
            value={speed}
            onChange={(e) => setSpeed(parseFloat(e.target.value))}
            className="w-24 accent-cyan-400 cursor-pointer"
          />
          <span className="text-xs font-mono text-cyan-400 w-8">{speed}x</span>
        </div>
      </div>
    </div>
  );
}
