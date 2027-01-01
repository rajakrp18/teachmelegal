"use client";

import React, { useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer, Sparkles } from "@react-three/drei";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/** Computes exact 3D position, length, and quaternion for a pan chain segment. */
function buildChainTransform(angle, hookY = 0.98, rimRadius = 0.45, rimY = 0.01) {
  const start = new THREE.Vector3(0, hookY, 0);
  const end = new THREE.Vector3(
    Math.cos(angle) * rimRadius,
    rimY,
    Math.sin(angle) * rimRadius
  );
  const mid = new THREE.Vector3().addVectors(start, end).multiplyScalar(0.5);
  const dir = new THREE.Vector3().subVectors(end, start);
  const length = dir.length();
  const quat = new THREE.Quaternion().setFromUnitVectors(
    new THREE.Vector3(0, 1, 0),
    dir.normalize()
  );
  const euler = new THREE.Euler().setFromQuaternion(quat);
  return {
    position: [mid.x, mid.y, mid.z],
    rotation: [euler.x, euler.y, euler.z],
    length,
    rimPos: [end.x, end.y, end.z],
  };
}

/**
 * Procedural 3D Scales of Justice revolving smoothly a full 360 degrees
 * with named sub-assemblies for GSAP ScrollTrigger deconstruction and drag inspection.
 */
function ScalesAssembly({ scrollProgressRef, reducedMotion, dragAngleRef }) {
  const assemblyRef = useRef(null);
  const basePedestalRef = useRef(null);
  const centralPillarRef = useRef(null);
  const fulcrumBeamRef = useRef(null);
  const leftPanRef = useRef(null);
  const rightPanRef = useRef(null);
  const haloRingRef = useRef(null);
  const particlesRef = useRef(null);

  // Use delta-based accumulator cleanly instead of reading state.clock
  const elapsedRef = useRef(0);
  const spinAngleRef = useRef(0.3);

  const chains = useMemo(
    () =>
      [0, (Math.PI * 2) / 3, (Math.PI * 4) / 3].map((angle) =>
        buildChainTransform(angle)
      ),
    []
  );

  // HDRI-lit PBR Materials
  const goldMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color("#d4af37"),
        metalness: 0.92,
        roughness: 0.2,
        envMapIntensity: 1.5,
      }),
    []
  );

  const brightGoldMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color("#f0d37a"),
        metalness: 0.95,
        roughness: 0.14,
        envMapIntensity: 1.7,
      }),
    []
  );

  const obsidianMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color("#0b1628"),
        metalness: 0.45,
        roughness: 0.32,
        envMapIntensity: 1.1,
      }),
    []
  );

  // Custom GPU particle buffer for ambient gold dust
  const particlePositions = useMemo(() => {
    const count = 180;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const radius = 1.6 + Math.random() * 2.4;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = radius * Math.cos(phi) * 0.85;
      positions[i * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta);
    }
    return positions;
  }, []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.1);
    elapsedRef.current += dt;
    const t = elapsedRef.current;
    const p = reducedMotion ? 0 : scrollProgressRef.current;
    const damp = Math.min(1, dt * 6);

    if (!reducedMotion) {
      // Smooth continuous 360-degree revolution (~13s per full revolution)
      spinAngleRef.current += dt * 0.48;
    }

    if (assemblyRef.current) {
      const targetRotY = spinAngleRef.current + (dragAngleRef?.current || 0);
      const targetRotX = reducedMotion ? 0.06 : 0.07 - state.pointer.y * 0.1;
      const targetFloatY = reducedMotion ? 0 : Math.sin(t * 0.9) * 0.055;

      assemblyRef.current.rotation.y = THREE.MathUtils.lerp(
        assemblyRef.current.rotation.y,
        targetRotY,
        damp
      );
      assemblyRef.current.rotation.x = THREE.MathUtils.lerp(
        assemblyRef.current.rotation.x,
        targetRotX,
        damp
      );
      assemblyRef.current.position.y = THREE.MathUtils.lerp(
        assemblyRef.current.position.y,
        targetFloatY,
        damp
      );
    }

    // Deconstruct 3D sub-assemblies smoothly on scroll
    if (basePedestalRef.current) {
      basePedestalRef.current.position.y = THREE.MathUtils.lerp(
        basePedestalRef.current.position.y,
        -1.55 - p * 0.95,
        damp
      );
      basePedestalRef.current.rotation.y = THREE.MathUtils.lerp(
        basePedestalRef.current.rotation.y,
        -p * 0.5,
        damp
      );
    }

    if (centralPillarRef.current) {
      centralPillarRef.current.position.y = THREE.MathUtils.lerp(
        centralPillarRef.current.position.y,
        -0.15 + p * 0.25,
        damp
      );
      centralPillarRef.current.rotation.y = THREE.MathUtils.lerp(
        centralPillarRef.current.rotation.y,
        p * 1.4,
        damp
      );
    }

    if (fulcrumBeamRef.current) {
      fulcrumBeamRef.current.position.y = THREE.MathUtils.lerp(
        fulcrumBeamRef.current.position.y,
        1.15 + p * 1.1,
        damp
      );
      fulcrumBeamRef.current.rotation.z = THREE.MathUtils.lerp(
        fulcrumBeamRef.current.rotation.z,
        (reducedMotion ? 0 : Math.sin(t * 0.75) * 0.032) + p * 0.26,
        damp
      );
    }

    if (leftPanRef.current) {
      leftPanRef.current.position.x = THREE.MathUtils.lerp(
        leftPanRef.current.position.x,
        -1.25 - p * 1.25,
        damp
      );
      leftPanRef.current.position.y = THREE.MathUtils.lerp(
        leftPanRef.current.position.y,
        0.15 - p * 0.55,
        damp
      );
      leftPanRef.current.rotation.z = THREE.MathUtils.lerp(
        leftPanRef.current.rotation.z,
        p * 0.35,
        damp
      );
    }

    if (rightPanRef.current) {
      rightPanRef.current.position.x = THREE.MathUtils.lerp(
        rightPanRef.current.position.x,
        1.25 + p * 1.25,
        damp
      );
      rightPanRef.current.position.y = THREE.MathUtils.lerp(
        rightPanRef.current.position.y,
        0.15 - p * 0.35,
        damp
      );
      rightPanRef.current.rotation.z = THREE.MathUtils.lerp(
        rightPanRef.current.rotation.z,
        -p * 0.35,
        damp
      );
    }

    if (haloRingRef.current) {
      const targetScale = 1 + p * 0.35;
      haloRingRef.current.scale.setScalar(
        THREE.MathUtils.lerp(haloRingRef.current.scale.x, targetScale, damp)
      );
      haloRingRef.current.rotation.z = THREE.MathUtils.lerp(
        haloRingRef.current.rotation.z,
        t * 0.1 + p * 0.8,
        damp
      );
      haloRingRef.current.rotation.x = THREE.MathUtils.lerp(
        haloRingRef.current.rotation.x,
        0.18 + Math.sin(t * 0.4) * 0.08 + p * 0.4,
        damp
      );
    }

    if (particlesRef.current) {
      particlesRef.current.rotation.y = t * 0.05;
      const pScale = 1 + p * 0.45;
      particlesRef.current.scale.setScalar(
        THREE.MathUtils.lerp(particlesRef.current.scale.x, pScale, damp)
      );
    }
  });

  return (
    <group>
      {/* Chambers Halo Ring frames the revolving 3D Scales from behind */}
      <group ref={haloRingRef} position={[0, 0.1, -0.45]}>
        <mesh material={goldMaterial}>
          <torusGeometry args={[2.0, 0.02, 16, 96]} />
        </mesh>
      </group>

      {/* Full 360-degree Revolving Scales Turntable */}
      <group ref={assemblyRef} position={[0, 0, 0]} scale={0.94}>
        {/* 1. Base Pedestal */}
        <group ref={basePedestalRef} position={[0, -1.55, 0]}>
          <mesh material={obsidianMaterial} position={[0, 0, 0]}>
            <cylinderGeometry args={[0.92, 1.08, 0.24, 48]} />
          </mesh>
          <mesh material={goldMaterial} position={[0, 0.16, 0]}>
            <cylinderGeometry args={[0.72, 0.84, 0.1, 48]} />
          </mesh>
          <mesh material={obsidianMaterial} position={[0, 0.28, 0]}>
            <cylinderGeometry args={[0.42, 0.62, 0.16, 48]} />
          </mesh>
          <mesh material={brightGoldMaterial} position={[0, 0.37, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.38, 0.025, 16, 40]} />
          </mesh>
        </group>

        {/* 2. Central Fluted Pillar */}
        <group ref={centralPillarRef} position={[0, -0.15, 0]}>
          <mesh material={goldMaterial} position={[0, 0, 0]}>
            <cylinderGeometry args={[0.085, 0.13, 2.35, 32]} />
          </mesh>
          <mesh material={brightGoldMaterial} position={[0, -0.95, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.16, 0.035, 16, 36]} />
          </mesh>
          <mesh material={brightGoldMaterial} position={[0, 0.9, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.13, 0.03, 16, 36]} />
          </mesh>
          <mesh material={brightGoldMaterial} position={[0, 1.25, 0]}>
            <sphereGeometry args={[0.14, 32, 32]} />
          </mesh>
        </group>

        {/* 3. Fulcrum Beam */}
        <group ref={fulcrumBeamRef} position={[0, 1.15, 0]}>
          <mesh material={brightGoldMaterial} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.045, 0.045, 2.7, 24]} />
          </mesh>
          <mesh material={goldMaterial} position={[0, 0.26, 0]}>
            <coneGeometry args={[0.12, 0.36, 24]} />
          </mesh>
          <mesh material={brightGoldMaterial} position={[-1.25, 0, 0]}>
            <sphereGeometry args={[0.08, 24, 24]} />
          </mesh>
          <mesh material={brightGoldMaterial} position={[1.25, 0, 0]}>
            <sphereGeometry args={[0.08, 24, 24]} />
          </mesh>
        </group>

        {/* 4. Left Weighing Pan (aligned 3-point suspension chains) */}
        <group ref={leftPanRef} position={[-1.25, 0.15, 0]}>
          <mesh material={brightGoldMaterial} position={[0, 0.98, 0]}>
            <torusGeometry args={[0.05, 0.015, 12, 24]} />
          </mesh>
          {chains.map((chain, idx) => (
            <React.Fragment key={idx}>
              <mesh
                material={goldMaterial}
                position={chain.position}
                rotation={chain.rotation}
              >
                <cylinderGeometry args={[0.012, 0.012, chain.length, 12]} />
              </mesh>
              <mesh material={brightGoldMaterial} position={chain.rimPos}>
                <sphereGeometry args={[0.025, 12, 12]} />
              </mesh>
            </React.Fragment>
          ))}
          <mesh material={brightGoldMaterial} position={[0, -0.02, 0]}>
            <cylinderGeometry args={[0.52, 0.38, 0.08, 40]} />
          </mesh>
          <mesh material={obsidianMaterial} position={[0, 0.01, 0]}>
            <cylinderGeometry args={[0.45, 0.45, 0.03, 40]} />
          </mesh>
        </group>

        {/* 5. Right Weighing Pan (aligned 3-point suspension chains) */}
        <group ref={rightPanRef} position={[1.25, 0.15, 0]}>
          <mesh material={brightGoldMaterial} position={[0, 0.98, 0]}>
            <torusGeometry args={[0.05, 0.015, 12, 24]} />
          </mesh>
          {chains.map((chain, idx) => (
            <React.Fragment key={idx}>
              <mesh
                material={goldMaterial}
                position={chain.position}
                rotation={chain.rotation}
              >
                <cylinderGeometry args={[0.012, 0.012, chain.length, 12]} />
              </mesh>
              <mesh material={brightGoldMaterial} position={chain.rimPos}>
                <sphereGeometry args={[0.025, 12, 12]} />
              </mesh>
            </React.Fragment>
          ))}
          <mesh material={brightGoldMaterial} position={[0, -0.02, 0]}>
            <cylinderGeometry args={[0.52, 0.38, 0.08, 40]} />
          </mesh>
          <mesh material={obsidianMaterial} position={[0, 0.01, 0]}>
            <cylinderGeometry args={[0.45, 0.45, 0.03, 40]} />
          </mesh>
        </group>
      </group>

      {/* Ambient Gold Particle Effect */}
      <points ref={particlesRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={particlePositions.length / 3}
            array={particlePositions}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          color="#e5c158"
          size={0.045}
          transparent
          opacity={0.55}
          sizeAttenuation
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>

      {!reducedMotion && (
        <Sparkles
          count={48}
          scale={[5, 4.5, 4]}
          size={2.2}
          speed={0.35}
          opacity={0.5}
          color="#f3d789"
        />
      )}
    </group>
  );
}

export default function HeroCanvas({ triggerRef, initialProgress = 0 }) {
  const scrollProgressRef = useRef(initialProgress);
  const dragAngleRef = useRef(0);
  const dragStateRef = useRef({ active: false, lastX: 0 });
  const [dragging, setDragging] = React.useState(false);
  const [reducedMotion, setReducedMotion] = React.useState(false);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: reduce)", () => {
        setReducedMotion(true);
        scrollProgressRef.current = initialProgress;
      });

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        setReducedMotion(false);
        if (!triggerRef?.current) return;

        ScrollTrigger.create({
          trigger: triggerRef.current,
          start: "top top",
          end: "bottom top",
          scrub: 1.2,
          onUpdate: (self) => {
            scrollProgressRef.current =
              initialProgress > 0
                ? Math.max(0.25, initialProgress - self.progress * 0.35)
                : self.progress;
          },
        });
      });

      return () => mm.revert();
    },
    { dependencies: [triggerRef, initialProgress] }
  );

  const handlePointerDown = (e) => {
    dragStateRef.current = { active: true, lastX: e.clientX };
    setDragging(true);
  };

  const handlePointerMove = (e) => {
    if (!dragStateRef.current.active) return;
    const dx = e.clientX - dragStateRef.current.lastX;
    dragStateRef.current.lastX = e.clientX;
    dragAngleRef.current += dx * 0.012;
  };

  const handlePointerUp = () => {
    if (!dragStateRef.current.active) return;
    dragStateRef.current.active = false;
    setDragging(false);
  };

  return (
    <div
      className="hero-three-stage"
      aria-hidden="true"
      title="Drag to spin 360°"
      style={{ cursor: dragging ? "grabbing" : "grab", touchAction: "pan-y" }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
      onPointerCancel={handlePointerUp}
    >
      <Canvas
        dpr={[1, 2]}
        camera={{ position: [0, 0.3, 5.4], fov: 42 }}
        gl={{
          antialias: true,
          alpha: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.15,
        }}
      >
        {/* Procedural Studio HDRI Environment for Metallic Gold & Obsidian Reflections */}
        <Environment resolution={256}>
          <group rotation={[-Math.PI / 3, 0, 0]}>
            <Lightformer
              form="rect"
              intensity={3.5}
              color="#fff3d1"
              position={[0, 4, 2]}
              scale={[8, 3, 1]}
            />
            <Lightformer
              form="circle"
              intensity={2.4}
              color="#d4af37"
              position={[-4, 1, 3]}
              scale={4}
            />
            <Lightformer
              form="rect"
              intensity={1.8}
              color="#3b82f6"
              position={[5, -2, 2]}
              scale={[6, 4, 1]}
            />
            <Lightformer
              form="ring"
              intensity={1.5}
              color="#f8fafc"
              position={[0, -4, -2]}
              scale={6}
            />
          </group>
        </Environment>

        <ambientLight intensity={0.35} color="#cbd5e1" />
        <directionalLight position={[4, 6, 4]} intensity={1.8} color="#fff5d6" />
        <pointLight position={[-4, -2, 3]} intensity={1.1} color="#d4af37" />

        <ScalesAssembly
          scrollProgressRef={scrollProgressRef}
          reducedMotion={reducedMotion}
          dragAngleRef={dragAngleRef}
        />
      </Canvas>
    </div>
  );
}
