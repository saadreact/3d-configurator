import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import Model3D from './Model3D';

function LoadingFallback() {
  return (
    <mesh>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial color="#666" />
    </mesh>
  );
}

function Scene3D() {
  return (
    <div style={{ 
      width: '100vw', 
      height: '100vh', 
      background: '#ffffff',
      position: 'fixed',
      top: 0,
      left: 0,
      margin: 0,
      padding: 0
    }}>
      <Canvas
        camera={{ 
          position: [3, 1, 3], 
          fov: 60,
          near: 0.1,
          far: 1000
        }}
        gl={{ 
          antialias: true,
          alpha: false,
          powerPreference: "high-performance",
          toneMapping: THREE.ACESFilmicToneMapping,
          outputColorSpace: THREE.SRGBColorSpace
        }}
        shadows
        style={{ background: '#ffffff' }}
      >
        {/* Set scene background to white */}
        <color attach="background" args={['#ffffff']} />
        {/* Basic lighting setup for model visibility */}
        <ambientLight intensity={0.8} color="#ffffff" />
        
        {/* Main directional light */}
        <directionalLight 
          position={[5, 10, 5]} 
          intensity={1.8}
          color="#ffffff"
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
          shadow-camera-far={50}
          shadow-camera-left={-10}
          shadow-camera-right={10}
          shadow-camera-top={10}
          shadow-camera-bottom={-10}
        />
        
        {/* Fill light */}
        <directionalLight 
          position={[-3, 5, -3]} 
          intensity={0.8}
          color="#ffffff"
        />
        
        {/* Rim light */}
        <directionalLight 
          position={[0, 2, -8]} 
          intensity={0.6}
          color="#ffffff"
        />
        
        {/* Chair Model with Suspense for loading */}
        <Suspense fallback={<LoadingFallback />}>
          <Model3D />
        </Suspense>
        
        {/* Ground shadow removed for maximum brightness */}
        
        {/* Controls - Rotation and zoom around model origin */}
        <OrbitControls
          enablePan={false}
          enableZoom={true}
          enableRotate={true}
          enableDamping={true}
          dampingFactor={0.05}
          target={[0, 0, 0]}
          zoomSpeed={0.5}
          minDistance={0.1}
          maxDistance={3}
          autoRotate={false}
        />
      </Canvas>
    </div>
  );
}

export default Scene3D;
