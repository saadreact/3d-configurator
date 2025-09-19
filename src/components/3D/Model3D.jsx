import React, { useRef } from 'react';
import { useGLTF } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { MODELS } from '../../config/assets';

function Model3D() {
  const meshRef = useRef();
  
  // Get model configuration
  const modelConfig = MODELS['chair1'];
  
  // Load the GLTF model
  const { scene } = useGLTF(modelConfig?.model || '/assets/models/1/chair1_v03.glb');

  // Optional rotation animation
  useFrame((state) => {
    if (meshRef.current) {
      // Subtle rotation for showcase
      meshRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.2) * 0.1;
    }
  });

  return (
    <primitive
      ref={meshRef}
      object={scene}
      scale={modelConfig?.scale || [1, 1, 1]}
      position={modelConfig?.position || [0, 0, 0]}
      rotation={modelConfig?.rotation || [0, 0, 0]}
    />
  );
}

// Preload the model for better performance
useGLTF.preload('/assets/models/1/chair1_v03.glb');

export default Model3D;
