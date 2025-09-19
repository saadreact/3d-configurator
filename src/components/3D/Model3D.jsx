import React, { useRef, useEffect } from 'react';
import { useGLTF } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { MODELS } from '../../config/assets';

function Model3D() {
  const meshRef = useRef();
  
  // Get model configuration
  const modelConfig = MODELS['chair1'];
  
  // Load the GLTF model
  const { scene, materials } = useGLTF(modelConfig?.model || '/assets/models/1/chair1_v03.glb');
  
  // Debug materials information
  useEffect(() => {
    if (scene && materials) {
      console.log('🔍 Model Materials Debug:');
      console.log('Total materials from GLTF:', Object.keys(materials).length);
      console.log('Material names:', Object.keys(materials));
      console.log('Materials object:', materials);
      
      let meshCount = 0;
      let materialCount = 0;
      const uniqueMaterials = new Set();
      
      scene.traverse((child) => {
        if (child.isMesh) {
          meshCount++;
          if (child.material) {
            if (Array.isArray(child.material)) {
              child.material.forEach(mat => {
                materialCount++;
                uniqueMaterials.add(mat.name || `Unnamed_${mat.uuid}`);
              });
            } else {
              materialCount++;
              uniqueMaterials.add(child.material.name || `Unnamed_${child.material.uuid}`);
            }
            console.log(`Mesh: ${child.name || 'Unnamed'}, Material: ${child.material.name || 'Unnamed'}, Type: ${child.material.type}`);
          }
        }
      });
      
      console.log('📊 Summary:');
      console.log(`Total meshes: ${meshCount}`);
      console.log(`Total material instances: ${materialCount}`);
      console.log(`Unique materials: ${uniqueMaterials.size}`);
      console.log('Unique material names:', Array.from(uniqueMaterials));
    }
  }, [scene, materials]);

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
