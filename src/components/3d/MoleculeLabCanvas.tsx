"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { MoleculePreset } from "@/types";
import { DEMO_MOLECULES } from "@/lib/demo-data";
import { Play, Pause, RotateCcw, Eye, Sparkles } from "lucide-react";
import { sounds } from "@/lib/sound-effects";
import { LatexRenderer } from "@/components/ui/LatexRenderer";

interface MoleculeLabCanvasProps {
  onMoleculeChange?: (mol: MoleculePreset) => void;
}

export function MoleculeLabCanvas({ onMoleculeChange }: MoleculeLabCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [selectedMolecule, setSelectedMolecule] = useState<MoleculePreset>(DEMO_MOLECULES[0]);
  const [isRotating, setIsRotating] = useState(true);
  const [showDensityClouds, setShowDensityClouds] = useState(false);

  const sceneRef = useRef<THREE.Scene | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const moleculeGroupRef = useRef<THREE.Group | null>(null);
  const animationFrameRef = useRef<number | null>(null);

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
    camera.position.set(0, 3, 7);
    camera.lookAt(0, 0, 0);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    rendererRef.current = renderer;

    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.0);
    scene.add(ambientLight);

    const dirLight1 = new THREE.DirectionalLight(0xffffff, 2.0);
    dirLight1.position.set(5, 10, 7);
    scene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight(0x00f0ff, 1.2);
    dirLight2.position.set(-5, -5, -5);
    scene.add(dirLight2);

    const molGroup = new THREE.Group();
    scene.add(molGroup);
    moleculeGroupRef.current = molGroup;

    buildMolecule(selectedMolecule, showDensityClouds);

    // Mouse rotation
    const handleMouseDown = (e: MouseEvent) => {
      isDragging.current = true;
      previousMousePosition.current = { x: e.clientX, y: e.clientY };
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging.current || !moleculeGroupRef.current) return;
      const deltaX = e.clientX - previousMousePosition.current.x;
      const deltaY = e.clientY - previousMousePosition.current.y;

      moleculeGroupRef.current.rotation.y += deltaX * 0.008;
      moleculeGroupRef.current.rotation.x += deltaY * 0.008;

      previousMousePosition.current = { x: e.clientX, y: e.clientY };
    };

    const handleMouseUp = () => {
      isDragging.current = false;
    };

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      if (!cameraRef.current) return;
      cameraRef.current.position.z = THREE.MathUtils.clamp(
        cameraRef.current.position.z + e.deltaY * 0.01,
        3,
        20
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

      if (isRotating && moleculeGroupRef.current && !isDragging.current) {
        moleculeGroupRef.current.rotation.y += delta * 0.5;
        moleculeGroupRef.current.rotation.x += delta * 0.2;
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
  }, []);

  const buildMolecule = (mol: MoleculePreset, withClouds: boolean) => {
    if (!moleculeGroupRef.current) return;
    const group = moleculeGroupRef.current;
    while (group.children.length > 0) group.remove(group.children[0]);

    // 1. Create Atom Spheres
    mol.atoms.forEach((atom) => {
      const atomMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(atom.color),
        roughness: 0.2,
        metalness: 0.3,
      });

      const sphere = new THREE.Mesh(new THREE.SphereGeometry(atom.radius, 32, 32), atomMat);
      sphere.position.set(...atom.position);
      group.add(sphere);

      // Optional Electron Density Cloud Halo
      if (withClouds) {
        const cloudMat = new THREE.MeshBasicMaterial({
          color: new THREE.Color(atom.color),
          transparent: true,
          opacity: 0.18,
          wireframe: true,
        });
        const cloud = new THREE.Mesh(
          new THREE.SphereGeometry(atom.radius * 1.8, 16, 16),
          cloudMat
        );
        cloud.position.set(...atom.position);
        group.add(cloud);
      }
    });

    // 2. Create Bond Cylinders
    mol.bonds.forEach((bond) => {
      const startPos = new THREE.Vector3(...mol.atoms[bond.start].position);
      const endPos = new THREE.Vector3(...mol.atoms[bond.end].position);

      const distance = startPos.distanceTo(endPos);
      const direction = new THREE.Vector3().subVectors(endPos, startPos).normalize();

      const bondMat = new THREE.MeshStandardMaterial({
        color: 0x94a3b8,
        roughness: 0.3,
        metalness: 0.5,
      });

      if (bond.order === 1) {
        const cylinder = new THREE.Mesh(
          new THREE.CylinderGeometry(0.08, 0.08, distance, 16),
          bondMat
        );

        // Position cylinder at midpoint and orient
        cylinder.position.copy(startPos).add(endPos).multiplyScalar(0.5);
        cylinder.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction);
        group.add(cylinder);
      } else if (bond.order === 2) {
        // Double bond: two parallel cylinders
        [-0.08, 0.08].forEach((offset) => {
          const cylinder = new THREE.Mesh(
            new THREE.CylinderGeometry(0.06, 0.06, distance, 16),
            bondMat
          );
          const mid = new THREE.Vector3().copy(startPos).add(endPos).multiplyScalar(0.5);
          mid.x += offset;
          cylinder.position.copy(mid);
          cylinder.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction);
          group.add(cylinder);
        });
      }
    });
  };

  const handleSelectMolecule = (mol: MoleculePreset) => {
    sounds.playClick();
    setSelectedMolecule(mol);
    buildMolecule(mol, showDensityClouds);
    if (onMoleculeChange) onMoleculeChange(mol);
  };

  const toggleDensityClouds = () => {
    sounds.playClick();
    const nextVal = !showDensityClouds;
    setShowDensityClouds(nextVal);
    buildMolecule(selectedMolecule, nextVal);
  };

  const resetView = () => {
    sounds.playClick();
    if (cameraRef.current && moleculeGroupRef.current) {
      cameraRef.current.position.set(0, 3, 7);
      cameraRef.current.lookAt(0, 0, 0);
      moleculeGroupRef.current.rotation.set(0, 0, 0);
    }
  };

  return (
    <div className="flex flex-col h-full rounded-2xl overflow-hidden bg-slate-950/80 border border-purple-500/20 backdrop-blur-xl relative">
      <div
        ref={containerRef}
        className="w-full h-[460px] cursor-grab active:cursor-grabbing relative flex items-center justify-center select-none"
      >
        {/* Info Overlay */}
        <div className="absolute top-4 left-4 z-10 flex flex-col gap-1.5 pointer-events-none">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900/90 border border-white/10 backdrop-blur-md">
            <span className="font-bold text-sm text-white">{selectedMolecule.name}</span>
            <LatexRenderer latex={selectedMolecule.formulaLatex} className="text-xs text-purple-300 font-bold" />
          </div>

          <div className="text-[11px] font-mono text-slate-400 bg-slate-900/80 px-2.5 py-1 rounded-lg border border-white/5 backdrop-blur-sm">
            Geometry: {selectedMolecule.geometry} • Angle: {selectedMolecule.bondAngle}
          </div>
        </div>

        {/* Top Right Controls */}
        <div className="absolute top-4 right-4 z-10 flex items-center gap-1.5 bg-slate-900/80 p-1.5 rounded-xl border border-white/10 backdrop-blur-md">
          <button
            onClick={() => {
              sounds.playClick();
              setIsRotating(!isRotating);
            }}
            className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
            title={isRotating ? "Pause Spin" : "Auto Spin"}
          >
            {isRotating ? <Pause className="w-4 h-4 text-purple-400" /> : <Play className="w-4 h-4 text-emerald-400" />}
          </button>
          <button
            onClick={toggleDensityClouds}
            className={`p-1.5 rounded-lg transition-colors ${
              showDensityClouds ? "text-purple-400 bg-purple-500/20" : "text-slate-300 hover:bg-white/10"
            }`}
            title="Toggle Electron Orbitals Cloud"
          >
            <Eye className="w-4 h-4" />
          </button>
          <button
            onClick={resetView}
            className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
            title="Reset 3D Camera"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>

        <div className="absolute bottom-3 text-center w-full pointer-events-none text-[11px] font-mono text-slate-500">
          ✦ Drag to inspect 3D VSEPR structure • Scroll to zoom in/out
        </div>
      </div>

      {/* Preset Molecules Bar */}
      <div className="p-4 border-t border-white/10 bg-slate-900/60 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider mr-1">
            Molecules:
          </span>
          {DEMO_MOLECULES.map((mol) => {
            const isSelected = selectedMolecule.id === mol.id;
            return (
              <button
                key={mol.id}
                onClick={() => handleSelectMolecule(mol)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all border ${
                  isSelected
                    ? "bg-purple-500/20 text-purple-300 border-purple-400 shadow-neon-purple scale-105"
                    : "bg-slate-800/80 text-slate-300 border-white/10 hover:border-purple-500/40 hover:bg-slate-800"
                }`}
              >
                {mol.name.split(" ")[0]} ({mol.formula})
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-4 text-xs font-mono text-slate-400">
          {selectedMolecule.properties.map((p, idx) => (
            <span key={idx}>
              <strong className="text-slate-300">{p.label}:</strong> {p.value}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
