import React, { Suspense, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import Model3D from './Model3D';

function LoadingFallback() {
  const groupRef = useRef();
  const ringRef = useRef();
  const sphereRef = useRef();
  
  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    
    // Rotate the ring
    if (ringRef.current) {
      ringRef.current.rotation.x += 0.03;
      ringRef.current.rotation.y += 0.02;
    }
    
    // Pulse the sphere
    if (sphereRef.current) {
      const scale = 1 + Math.sin(time * 2) * 0.2;
      sphereRef.current.scale.set(scale, scale, scale);
    }
    
    // Gentle rotation of the whole group
    if (groupRef.current) {
      groupRef.current.rotation.y += 0.01;
    }
  });
  
  return (
    <group ref={groupRef}>
      {/* Rotating ring loader */}
      <mesh ref={ringRef} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.5, 0.08, 16, 32]} />
        <meshStandardMaterial 
          color="#007bff" 
          emissive="#0056b3"
          emissiveIntensity={0.5}
          metalness={0.8}
          roughness={0.2}
        />
      </mesh>
      
      {/* Inner pulsing sphere */}
      <mesh ref={sphereRef}>
        <sphereGeometry args={[0.3, 32, 32]} />
        <meshStandardMaterial 
          color="#ffffff" 
          emissive="#007bff"
          emissiveIntensity={0.3}
          metalness={0.5}
          roughness={0.3}
          transparent
          opacity={0.8}
        />
      </mesh>
      
      {/* Ambient light for the loader */}
      <pointLight position={[0, 0, 0]} intensity={0.5} color="#007bff" />
    </group>
  );
}

function Scene3D({ modelId, stitchColor, fabricColor, fabricType, patternId, meshCustomizations, highlightedMesh }) {
  const controlsRef = useRef();
  
  const resetCamera = () => {
    if (controlsRef.current) {
      // Reset camera position
      controlsRef.current.object.position.set(3, 2, 3);
      // Reset target/lookAt
      controlsRef.current.target.set(0, 0, 0);
      // Update controls
      controlsRef.current.update();
    }
  };
  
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
          ref={controlsRef}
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
      
      {/* Reset Camera Button */}
      <button
        onClick={resetCamera}
        style={{
          position: 'absolute',
          bottom: '20px',
          left: '20px',
          padding: '12px 20px',
          backgroundColor: 'rgba(0, 123, 255, 0.85)',
          color: 'white',
          border: 'none',
          borderRadius: '8px',
          cursor: 'pointer',
          fontSize: '14px',
          fontWeight: '600',
          boxShadow: '0 2px 8px rgba(0, 123, 255, 0.3)',
          transition: 'all 0.2s ease',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          zIndex: 10,
          backdropFilter: 'blur(10px)'
        }}
        onMouseEnter={(e) => {
          e.target.style.backgroundColor = 'rgba(0, 86, 179, 0.95)';
          e.target.style.transform = 'translateY(-2px)';
          e.target.style.boxShadow = '0 4px 12px rgba(0, 123, 255, 0.4)';
        }}
        onMouseLeave={(e) => {
          e.target.style.backgroundColor = 'rgba(0, 123, 255, 0.85)';
          e.target.style.transform = 'translateY(0)';
          e.target.style.boxShadow = '0 2px 8px rgba(0, 123, 255, 0.3)';
        }}
        title="Reset camera to default position"
      >
        <svg 
          width="16" 
          height="16" 
          viewBox="0 0 24 24" 
          fill="none" 
          stroke="currentColor" 
          strokeWidth="2" 
          strokeLinecap="round" 
          strokeLinejoin="round"
        >
          <path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" />
          <path d="M21 3v5h-5" />
          <path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" />
          <path d="M3 21v-5h5" />
        </svg>
        Reset View
      </button>
    </div>
  );
}

export default Scene3D;
