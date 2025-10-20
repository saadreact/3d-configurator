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

function Scene3D({ modelId, stitchColor, fabricColor, fabricType, patternId, meshCustomizations, highlightedMesh }) {
  return (
    <div style={{ 
      width: '100%', 
      height: '100%', 
      background: '#f5f5f5',
      position: 'relative',
      margin: 0,
      padding: 0
    }}>
      <Canvas
        camera={{ 
          position: [3, 2, 3], 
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
        style={{ background: '#f5f5f5' }}
      >
        {/* Set scene background to white */}
        <color attach="background" args={['#f5f5f5']} />
        {/* Improved lighting setup for materials and stitching */}
        <ambientLight intensity={0.4} color="#ffffff" />
        
        {/* Main key light */}
        <directionalLight 
          position={[5, 8, 5]} 
          intensity={2.2}
          color="#ffffff"
          castShadow
          shadow-mapSize-width={2048}
          shadow-mapSize-height={2048}
          shadow-camera-far={50}
          shadow-camera-left={-10}
          shadow-camera-right={10}
          shadow-camera-top={10}
          shadow-camera-bottom={-10}
          shadow-bias={-0.0001}
        />
        
        {/* Fill light from opposite side */}
        <directionalLight 
          position={[-4, 6, -3]} 
          intensity={1.2}
          color="#fff8e1"
        />
        
        {/* Top rim light for definition */}
        <directionalLight 
          position={[0, 10, -6]} 
          intensity={0.8}
          color="#ffffff"
        />
        
        {/* Additional spot for material highlights */}
        <spotLight
          position={[3, 6, 8]}
          angle={0.3}
          penumbra={0.1}
          intensity={1.5}
          color="#ffffff"
        />
        
        {/* Chair Model with Suspense for loading */}
        <Suspense fallback={<LoadingFallback />}>
          <Model3D 
            modelId={modelId}
            stitchColor={stitchColor}
            fabricColor={fabricColor}
            fabricType={fabricType}
            patternId={patternId}
            meshCustomizations={meshCustomizations}
            highlightedMesh={highlightedMesh}
          />
        </Suspense>
        
        {/* Ground shadow removed for maximum brightness */}
        
        {/* Controls - Rotation and zoom around model origin */}
        <OrbitControls
          enablePan={false}
          enableZoom={true}
          enableRotate={true}
          enableDamping={true}
          dampingFactor={0.05}
          target={[0,0,0]}
          zoomSpeed={0.5}
          minDistance={0.9}
          maxDistance={3}
          autoRotate={false}
        />
      </Canvas>
    </div>
  );
}

export default Scene3D;
