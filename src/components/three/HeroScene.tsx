"use client";

import React, { useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls, Sphere, MeshDistortMaterial, Float, Points, PointMaterial } from "@react-three/drei";
import * as THREE from "three";

// Dynamic particle field in background
function BackgroundParticles() {
  const pointsRef = useRef<THREE.Points>(null);
  
  // Generate random particles
  const [positions] = useState(() => {
    const arr = new Float32Array(300 * 3);
    for (let i = 0; i < 300 * 3; i++) {
      arr[i] = (Math.random() - 0.5) * 15;
    }
    return arr;
  });

  useFrame((state) => {
    if (pointsRef.current) {
      pointsRef.current.rotation.y = state.clock.getElapsedTime() * 0.05;
      pointsRef.current.rotation.x = state.clock.getElapsedTime() * 0.02;
    }
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
      </bufferGeometry>
      <PointMaterial
        transparent
        color="#06B6D4"
        size={0.08}
        sizeAttenuation
        depthWrite={false}
        opacity={0.6}
      />
    </points>
  );
}

// Floating code cubes
function FloatingCube({ position, color, speed }: { position: [number, number, number]; color: string; speed: number }) {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.x += 0.01 * speed;
      meshRef.current.rotation.y += 0.015 * speed;
      // Soft vertical floating
      meshRef.current.position.y = position[1] + Math.sin(state.clock.getElapsedTime() * speed) * 0.3;
    }
  });

  return (
    <mesh ref={meshRef} position={position}>
      <boxGeometry args={[0.5, 0.5, 0.5]} />
      <meshStandardMaterial
        color={color}
        roughness={0.2}
        metalness={0.8}
        wireframe
      />
    </mesh>
  );
}

// Central glowing "AI brain/sphere" model
function CentralCore() {
  const sphereRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);
  const { mouse } = useThree();

  useFrame((state) => {
    if (sphereRef.current) {
      const time = state.clock.getElapsedTime();
      sphereRef.current.rotation.y = time * 0.3;
      sphereRef.current.rotation.x = time * 0.1;
      
      // Mouse parallax / tilt interaction
      sphereRef.current.position.x = mouse.x * 1.2;
      sphereRef.current.position.y = mouse.y * 1.2;
      
      // Distort scale on hover
      const scale = hovered ? 1.2 + Math.sin(time * 5) * 0.05 : 1.0;
      sphereRef.current.scale.set(scale, scale, scale);
    }
  });

  return (
    <group>
      {/* Outer wireframe shell */}
      <Sphere
        ref={sphereRef as any}
        args={[1.6, 32, 32]}
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
      >
        <meshStandardMaterial
          color={hovered ? "#06B6D4" : "#8B5CF6"}
          wireframe
          transparent
          opacity={0.4}
        />
      </Sphere>

      {/* Inner solid pulsating core */}
      <Sphere args={[0.9, 32, 32]} position={[0, 0, 0]}>
        <MeshDistortMaterial
          color="#6366F1"
          attach="material"
          distort={0.4}
          speed={3}
          roughness={0.1}
          metalness={0.9}
        />
      </Sphere>
    </group>
  );
}

export default function HeroScene() {
  return (
    <div className="w-full h-full min-h-[450px] lg:min-h-[600px] relative">
      <Canvas camera={{ position: [0, 0, 5.5], fov: 60 }}>
        <ambientLight intensity={0.6} />
        <pointLight position={[10, 10, 10]} intensity={1.5} color="#06B6D4" />
        <pointLight position={[-10, -10, -10]} intensity={1.0} color="#8B5CF6" />
        <directionalLight position={[0, 5, 5]} intensity={1.2} color="#ffffff" />
        
        <CentralCore />
        
        <FloatingCube position={[-2.5, 1.8, -1]} color="#06B6D4" speed={1.2} />
        <FloatingCube position={[2.8, 1.5, -2]} color="#8B5CF6" speed={0.9} />
        <FloatingCube position={[-2.2, -1.8, 1]} color="#6366F1" speed={1.5} />
        <FloatingCube position={[2.5, -2.0, -0.5]} color="#06B6D4" speed={1.1} />

        <BackgroundParticles />
        
        <OrbitControls enableZoom={false} enablePan={false} autoRotate autoRotateSpeed={0.5} />
      </Canvas>
    </div>
  );
}
