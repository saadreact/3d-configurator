import React, { useRef, useEffect } from 'react';
import { useGLTF, useTexture } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { MODELS } from '../../config/assets';
import { createCarbonFiberMaterial, updateCarbonFiberUniforms } from '../../shaders/CarbonFiberMaterial';

function Model3D({ 
  stitchColor = '#ffffff',
  fabricColor = '#8B4513',
  fabricType = 'leather',
  meshCustomizations = {} // Individual mesh customizations
}) {
  const meshRef = useRef();
  const materialsRef = useRef(new Map()); // Track materials for updates
  
  // Get model configuration
  const modelConfig = MODELS['chair1'];
  
  // Load the GLTF model
  const { scene } = useGLTF(modelConfig.model);
  
  // Load textures from config
  const textures = useTexture({
    baseColor: modelConfig.textures.baseColor,
    normal: modelConfig.textures.normal,
    roughness: modelConfig.textures.roughness,
    metallic: modelConfig.textures.metallic,
    ao: modelConfig.textures.ao,
    stitch: modelConfig.textures.stitch,
  });
  
  // Define seat part categories
  const seatParts = {
    base: ['base', 'seat_bottom', 'seat_bottom_upper', 'seat_bottom_lower'],
    backrest: ['seat_back', 'seat_back_upper', 'seat_back_lover'],
    headrest: ['headset_front', 'headset_back'],
    armrests: ['left_arm_upper', 'left_arm_lover', 'right_arm_upper', 'right_arm_lower'],
    frame: ['bottom_cover']
  };
  
  // Fabric type definitions with PBR properties
  const fabricTypes = {
    leather: {
      name: 'Premium Leather',
      roughness: 0.6,
      metalness: 0.1,
      normalScale: 1.0,
      textureRepeat: [1, 1],
      hasStitching: true,
      stitchIntensity: 0.4,
    },
    cloth: {
      name: 'Fabric Cloth',
      roughness: 0.8,
      metalness: 0.0,
      normalScale: 0.5,
      textureRepeat: [2, 2],
      hasStitching: true,
      stitchIntensity: 0.2,
    },
    suede: {
      name: 'Suede Material',
      roughness: 0.9,
      metalness: 0.0,
      normalScale: 0.3,
      textureRepeat: [1.5, 1.5],
      hasStitching: false,
      stitchIntensity: 0.0,
    },
    vinyl: {
      name: 'Synthetic Vinyl',
      roughness: 0.2,
      metalness: 0.3,
      normalScale: 0.8,
      textureRepeat: [1, 1],
      hasStitching: true,
      stitchIntensity: 0.5,
    },
    mesh: {
      name: 'Breathable Mesh',
      roughness: 0.7,
      metalness: 0.0,
      normalScale: 2.0,
      textureRepeat: [4, 4],
      hasStitching: false,
      stitchIntensity: 0.0,
    },
    carbon: {
      name: 'Carbon Fiber',
      roughness: 0.1,
      metalness: 0.8,
      normalScale: 1.5,
      textureRepeat: [2, 2],
      hasStitching: false,
      stitchIntensity: 0.0,
    }
  };
  
  // Material configurations for different parts
  const materialConfigs = {
    base: {
      color: fabricColor,
      fabricType: fabricType,
      hasStitching: true,
      name: 'Seat Base'
    },
    backrest: {
      color: fabricColor,
      fabricType: fabricType,
      hasStitching: true,
      name: 'Backrest'
    },
    headrest: {
      color: fabricColor,
      fabricType: fabricType,
      hasStitching: true,
      name: 'Headrest'
    },
    armrests: {
      color: fabricColor,
      fabricType: fabricType,
      hasStitching: true,
      name: 'Armrests'
    },
    frame: {
      color: '#333333',
      fabricType: 'metal',
      hasStitching: false,
      name: 'Frame'
    }
  };
  
  // Helper function to determine part category
  const getPartCategory = (meshName) => {
    for (const [category, meshNames] of Object.entries(seatParts)) {
      if (meshNames.some(name => meshName.includes(name))) {
        return category;
      }
    }
    return 'frame'; // Default fallback
  };
  
  // Setup multi-part material system
  useEffect(() => {
    if (scene && textures.baseColor) {
      console.log('🔧 Setting up multi-part material system');
      
      // Configure textures
      Object.entries(textures).forEach(([key, texture]) => {
        if (texture && texture.colorSpace !== undefined) {
          texture.colorSpace = (key === 'baseColor' || key === 'stitch') 
            ? THREE.SRGBColorSpace 
            : THREE.NoColorSpace;
          texture.flipY = false;
        }
      });
      
      let partCounts = {};
      
      scene.traverse((child) => {
        if (child.isMesh) {
          const partCategory = getPartCategory(child.name);
          const config = materialConfigs[partCategory];
          
          // Count parts per category
          partCounts[partCategory] = (partCounts[partCategory] || 0) + 1;
          
          // Create material based on part category and individual customizations
          const meshCustomization = meshCustomizations[child.name] || {};
          const finalFabricColor = meshCustomization.fabricColor || config.color;
          const finalStitchColor = meshCustomization.stitchColor || stitchColor;
          const finalFabricType = meshCustomization.fabricType || config.fabricType;
          
          let materialProps;
          
          if (finalFabricType === 'metal' || config.fabricType === 'metal') {
            // Metal frame material
            materialProps = {
              color: finalFabricColor,
              roughness: 0.3,
              metalness: 0.8,
              envMapIntensity: 1.0,
            };
          } else {
            // Fabric material with type-specific properties
            const fabricProps = fabricTypes[finalFabricType] || fabricTypes.leather;
            
            materialProps = {
              color: finalFabricColor,
              // Only use texture map if using default brown color, otherwise use solid color
              map: finalFabricColor === '#8B4513' ? textures.baseColor : null,
              normalMap: textures.normal,
              roughnessMap: textures.roughness,
              metalnessMap: textures.metallic,
              aoMap: textures.ao,
              roughness: fabricProps.roughness,
              metalness: fabricProps.metalness,
              normalScale: new THREE.Vector2(fabricProps.normalScale, fabricProps.normalScale),
            };
            
            // Configure texture repeat based on fabric type
            if (textures.baseColor && finalFabricColor === '#8B4513') {
              textures.baseColor.wrapS = textures.baseColor.wrapT = THREE.RepeatWrapping;
              textures.baseColor.repeat.set(...fabricProps.textureRepeat);
            }
            if (textures.normal) {
              textures.normal.wrapS = textures.normal.wrapT = THREE.RepeatWrapping;
              textures.normal.repeat.set(...fabricProps.textureRepeat);
            }
            
            // Add stitching for fabric parts that support it
            if (config.hasStitching && fabricProps.hasStitching) {
              materialProps.emissiveMap = textures.stitch;
              materialProps.emissive = new THREE.Color(finalStitchColor);
              materialProps.emissiveIntensity = fabricProps.stitchIntensity;
              
              // Configure stitch texture repeat
              if (textures.stitch) {
                textures.stitch.wrapS = textures.stitch.wrapT = THREE.RepeatWrapping;
                textures.stitch.repeat.set(...fabricProps.textureRepeat);
              }
            }
          }
          
          // Create material based on fabric type
          if (finalFabricType === 'carbon') {
            // Use carbon fiber shader material
            console.log(`🎨 Applying CARBON FIBER shader to: ${child.name}`);
            child.material = createCarbonFiberMaterial(finalFabricColor);
            
            // Store reference for dynamic updates
            materialsRef.current.set(child.name, {
              material: child.material,
              type: 'carbon',
              fabricColor: finalFabricColor
            });
          } else {
            // Use standard PBR material
            child.material = new THREE.MeshStandardMaterial(materialProps);
            
            // Store reference for dynamic updates
            materialsRef.current.set(child.name, {
              material: child.material,
              type: 'standard',
              fabricColor: finalFabricColor
            });
          }
          child.castShadow = true;
          child.receiveShadow = true;
          
          const fabricName = config.fabricType === 'metal' ? 'Metal Frame' : fabricTypes[config.fabricType]?.name || 'Unknown';
          console.log(`✅ Applied ${config.name} (${fabricName}) material to: ${child.name}`);
        }
      });
      
      // Log part summary
      console.log('📊 Seat Parts Summary:');
      Object.entries(partCounts).forEach(([category, count]) => {
        console.log(`${materialConfigs[category].name}: ${count} parts`);
      });
    }
  }, [scene, textures, fabricColor, stitchColor, fabricType, meshCustomizations]);

  // Handle dynamic material updates
  useEffect(() => {
    materialsRef.current.forEach((materialData, meshName) => {
      const meshCustomization = meshCustomizations[meshName] || {};
      const newFabricColor = meshCustomization.fabricColor || fabricColor;
      
      if (materialData.type === 'carbon') {
        // Update carbon fiber shader uniforms
        if (materialData.fabricColor !== newFabricColor) {
          updateCarbonFiberUniforms(materialData.material, newFabricColor);
          materialData.fabricColor = newFabricColor;
        }
      } else if (materialData.type === 'standard') {
        // Update standard material colors
        if (materialData.fabricColor !== newFabricColor) {
          materialData.material.color.set(newFabricColor);
          materialData.fabricColor = newFabricColor;
        }
      }
    });
  }, [fabricColor, fabricType, meshCustomizations]);

  // Removed automatic rotation - model is now static
  // You can control rotation manually with OrbitControls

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
