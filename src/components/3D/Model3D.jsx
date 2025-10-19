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
  meshCustomizations = {}, // Individual mesh customizations
  highlightedMesh = null // Mesh name to highlight
}) {
  const meshRef = useRef();
  const materialsRef = useRef(new Map()); // Track materials for updates
  const testBoxRef = useRef();
  
  // Get model configuration
  const modelConfig = MODELS['chair1'];
  
  // Always load the GLTF model and textures (hooks must be called consistently)
  const { scene } = useGLTF(modelConfig.model);
  const textures = useTexture({
    baseColor: modelConfig.textures.baseColor,
    normal: modelConfig.textures.normal,
    diamondNormal: modelConfig.textures.diamondNormal,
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
    },
    debug_texture: {
      name: 'Debug Texture',
      roughness: 0.5,
      metalness: 0.0,
      normalScale: 1.0,
      textureRepeat: [1, 1],
      hasStitching: true,
      stitchIntensity: 1.0,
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
  
  // Create test box for debug texture
  useEffect(() => {
    if (fabricType === 'debug_texture') {
      console.log('🔍 Creating test box for debug texture');
      
      // Create test box geometry
      const geometry = new THREE.BoxGeometry(2, 2, 2);
      const testMesh = new THREE.Mesh(geometry);
      testMesh.name = 'debug_box';
      testMesh.position.set(0, 0, 0);
      testMesh.castShadow = true;
      testMesh.receiveShadow = true;
      
      // Create custom shader material with premium leather properties
      const vertexShader = `
        varying vec2 vUv;
        varying vec3 vNormal;
        varying vec3 vWorldPosition;
        
        void main() {
          vUv = uv;
          vNormal = normalize(normalMatrix * normal);
          vec4 worldPosition = modelMatrix * vec4(position, 1.0);
          vWorldPosition = worldPosition.xyz;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `;
      
      const fragmentShader = `
        uniform sampler2D baseTexture;
        uniform sampler2D stitchTexture;
        uniform vec3 fabricColor;
        uniform vec3 stitchColor;
        uniform bool hasBaseTexture;
        uniform bool hasStitchTexture;
        varying vec2 vUv;
        varying vec3 vNormal;
        varying vec3 vWorldPosition;
        
        void main() {
          // Start with base material color (fabric color)
          vec3 baseColor = fabricColor;
          
          // Apply base texture if available
          if (hasBaseTexture) {
            vec4 basePng = texture2D(baseTexture, vUv);
            float baseAlpha = dot(basePng.rgb, vec3(0.299, 0.587, 0.114));
            baseAlpha = step(0.1, baseAlpha);
            baseColor = mix(baseColor, basePng.rgb, baseAlpha);
          }
          
          // Premium leather lighting calculation
          vec3 normal = normalize(vNormal);
          vec3 lightDir = normalize(vec3(1.0, 1.0, 1.0)); // Simple directional light
          vec3 viewDir = normalize(cameraPosition - vWorldPosition);
          
          // Diffuse lighting (leather has soft diffuse reflection)
          float NdotL = max(dot(normal, lightDir), 0.0);
          vec3 diffuse = baseColor * NdotL * 0.8;
          
          // Ambient lighting (leather needs good ambient)
          vec3 ambient = baseColor * 0.3;
          
          // Subtle specular for leather sheen (not too shiny)
          vec3 reflectDir = reflect(-lightDir, normal);
          float spec = pow(max(dot(viewDir, reflectDir), 0.0), 8.0); // Low shininess for leather
          vec3 specular = vec3(0.1, 0.08, 0.06) * spec; // Warm specular tint
          
          // Combine for premium leather look
          vec3 finalColor = ambient + diffuse + specular;
          
          // Apply stitch overlay
          if (hasStitchTexture) {
            vec4 stitchPng = texture2D(stitchTexture, vUv);
            float stitchAlpha = dot(stitchPng.rgb, vec3(0.299, 0.587, 0.114));
            stitchAlpha = step(0.1, stitchAlpha);
            finalColor = mix(finalColor, stitchColor, stitchAlpha * 0.9);
          }
          
          gl_FragColor = vec4(finalColor, 1.0);
        }
      `;
      
      // Create shader material immediately
      testMesh.material = new THREE.ShaderMaterial({
        uniforms: {
          baseTexture: { value: null },
          stitchTexture: { value: null },
          fabricColor: { value: new THREE.Color(fabricColor) },
          stitchColor: { value: new THREE.Color(stitchColor) },
          hasBaseTexture: { value: false },
          hasStitchTexture: { value: false }
        },
        vertexShader,
        fragmentShader,
        side: THREE.DoubleSide
      });
      
      console.log('DEBUG: Custom shader material created immediately');
      
      // Store reference immediately so box appears
      testBoxRef.current = testMesh;
      materialsRef.current.set('debug_box', {
        material: testMesh.material,
        type: 'debugTexture',
        fabricColor: fabricColor,
        stitchColor: stitchColor
      });
      
      // Load textures asynchronously
      const loader = new THREE.TextureLoader();
      
      // Load base stitch texture (stich_png1.png as base)
      loader.load(
        '/assets/textures/1/stich_png1.png',
        (baseTexture) => {
          console.log('DEBUG: Base texture (stich_png1.png) loaded');
          baseTexture.wrapS = baseTexture.wrapT = THREE.RepeatWrapping;
          baseTexture.repeat.set(2, 2);
          baseTexture.colorSpace = THREE.SRGBColorSpace;
          
          // Update existing shader uniforms
          testMesh.material.uniforms.baseTexture.value = baseTexture;
          testMesh.material.uniforms.hasBaseTexture.value = true;
          console.log('DEBUG: Base texture added to shader');
          
          // Load stitch texture (overlay)
          loader.load(
            '/assets/textures/1/stich_png.png',
            (stitchTexture) => {
              console.log('DEBUG: Stitch texture loaded');
              stitchTexture.wrapS = stitchTexture.wrapT = THREE.RepeatWrapping;
              stitchTexture.repeat.set(1, 1);
              stitchTexture.colorSpace = THREE.SRGBColorSpace;
              
              // Update existing shader uniforms
              testMesh.material.uniforms.stitchTexture.value = stitchTexture;
              testMesh.material.uniforms.hasStitchTexture.value = true;
              
              console.log('DEBUG: Both textures loaded and added to shader uniforms');
            },
            undefined,
            (error) => {
              console.error('DEBUG: Failed to load stitch texture:', error);
            }
          );
        },
        undefined,
        (error) => {
          console.error('DEBUG: Failed to load base texture (stich_png1.png):', error);
          // Keep shader material with fabric color only
        }
      );
      
    } else {
      // Clear test box if not debug texture
      testBoxRef.current = null;
      materialsRef.current.delete('debug_box');
    }
  }, [fabricType]); // Only depend on fabricType, not colors
  
  // Setup multi-part material system (skip for debug_texture)
  useEffect(() => {
    if (fabricType !== 'debug_texture' && scene && textures.baseColor) {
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
              // For premium leather, we'll use a custom approach
              if (finalFabricType === 'leather') {
                // Store stitch info for custom shader creation
                materialProps.needsStitching = true;
                materialProps.stitchColor = finalStitchColor;
              } else {
                // For other fabric types, use emissive approach
                materialProps.emissiveMap = textures.stitch;
                materialProps.emissive = new THREE.Color(finalStitchColor);
                materialProps.emissiveIntensity = fabricProps.stitchIntensity;
              }
              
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
          } else if (finalFabricType === 'leather' && materialProps.needsStitching) {
            // Create custom premium leather material with proper AO and stitching
            console.log(`🪡 Creating premium leather with stitching for: ${child.name}`);
            
            const vertexShader = `
              varying vec2 vUv;
              varying vec3 vNormal;
              varying vec3 vWorldPosition;
              
              void main() {
                vUv = uv;
                vNormal = normalize(normalMatrix * normal);
                vec4 worldPosition = modelMatrix * vec4(position, 1.0);
                vWorldPosition = worldPosition.xyz;
                gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
              }
            `;
            
            const fragmentShader = `
              uniform sampler2D aoMap;
              uniform sampler2D diamondNormalMap;
              uniform sampler2D stitchMap;
              uniform vec3 fabricColor;
              uniform vec3 stitchColor;
              varying vec2 vUv;
              varying vec3 vNormal;
              varying vec3 vWorldPosition;
              
              // Procedural leather grain function - creates honeycomb/pebbled texture
              float leatherGrain(vec2 uv, float scale) {
                vec2 grid = uv * scale;
                vec2 gridId = floor(grid);
                vec2 gridUv = fract(grid);
                
                // Create hexagonal pattern for leather pebbles
                vec2 hex = gridUv - 0.5;
                float hexDist = max(abs(hex.x * 0.866 + hex.y * 0.5), abs(hex.x * 0.866 - hex.y * 0.5));
                hexDist = max(hexDist, abs(hex.x));
                
                // Add randomness for natural variation
                float random = fract(sin(dot(gridId, vec2(12.9898, 78.233))) * 43758.5453);
                float pebbleSize = 0.3 + 0.2 * random;
                
                // Create pebbled surface - all light grains
                float grain = 1.0 - smoothstep(pebbleSize - 0.1, pebbleSize, hexDist);
                grain *= 0.9 + 0.1 * random; // Light grains only, minimal variation
                
                return grain;
              }
              
              void main() {
                // Base leather color
                vec3 baseLeatherColor = fabricColor;
                
                // Generate procedural leather grain at multiple scales - ultra fine
                float grain1 = leatherGrain(vUv, 800.0); // Ultra fine grain
                float grain2 = leatherGrain(vUv, 600.0); // Very fine grain  
                float grain3 = leatherGrain(vUv, 400.0); // Fine grain
                
                // Combine grains for realistic leather texture
                float combinedGrain = grain1 * 0.6 + grain2 * 0.3 + grain3 * 0.1;
                
                // Apply grain to base color - consistent light appearance
                vec3 grainedLeather = baseLeatherColor * (0.85 + 0.15 * combinedGrain);
                
                // Enhanced leather lighting with grain affecting roughness
                vec3 normal = normalize(vNormal);
                vec3 lightDir = normalize(vec3(1.0, 1.0, 1.0));
                vec3 viewDir = normalize(cameraPosition - vWorldPosition);
                
                float NdotL = max(dot(normal, lightDir), 0.0);
                vec3 diffuse = grainedLeather * NdotL * 0.8;
                vec3 ambient = grainedLeather * 0.3;
                
                // Premium leather specular with grain variation
                vec3 reflectDir = reflect(-lightDir, normal);
                float spec = pow(max(dot(viewDir, reflectDir), 0.0), 12.0 + 8.0 * combinedGrain);
                vec3 specular = vec3(0.12, 0.10, 0.08) * spec * (0.8 + 0.4 * combinedGrain);
                
                vec3 leatherBase = ambient + diffuse + specular;
                
                // Simple UV flip for AO texture
                vec2 aoUV = vec2(vUv.x, 1.0 - vUv.y); // Flip vertical
                
                // Step 2: Apply AO layer (JPG - white areas neutral, dark areas create shadows)
                vec4 aoSample = texture2D(aoMap, aoUV);
                float aoIntensity = aoSample.r;
                // AO should darken areas but not make them completely black
                vec3 afterAO = leatherBase * mix(0.4, 1.0, aoIntensity);
                
                // Step 3: Apply Diamond Normal layer (JPG - white transparent, pattern visible)
                vec2 diamondUV = vec2(vUv.x, 1.0 - vUv.y); // Use same UV flip as AO
                vec4 diamondSample = texture2D(diamondNormalMap, diamondUV);
                
                // Detect non-white areas for diamond pattern
                float diamondLuminance = dot(diamondSample.rgb, vec3(0.299, 0.587, 0.114));
                float diamondMask = 1.0 - step(0.85, diamondLuminance); // White (>0.85) becomes transparent
                
                // Blend diamond pattern over AO result - more prominent
                vec3 afterDiamond = mix(afterAO, diamondSample.rgb * afterAO, diamondMask * 0.7);
                
                // Step 4: Apply Stitch layer (PNG - with independent color control)
                vec2 stitchUV = vec2(vUv.x, 1.0 - vUv.y); // Use same UV flip as AO
                vec4 stitchSample = texture2D(stitchMap, stitchUV);
                
                // Try both PNG alpha and luminance-based detection
                float stitchAlpha = stitchSample.a;
                
                // If alpha is not meaningful, use luminance detection
                if (stitchAlpha < 0.01) {
                  float stitchLuminance = dot(stitchSample.rgb, vec3(0.299, 0.587, 0.114));
                  // Detect non-white/non-black areas for stitching
                  stitchAlpha = step(0.1, stitchLuminance) * (1.0 - step(0.9, stitchLuminance));
                }
                
                // Final stitch overlay with independent stitch color
                vec3 finalResult = mix(afterDiamond, stitchColor, stitchAlpha * 0.8);
                
                gl_FragColor = vec4(finalResult, 1.0);
              }
            `;
            
            child.material = new THREE.ShaderMaterial({
              uniforms: {
                aoMap: { value: textures.ao },
                diamondNormalMap: { value: textures.diamondNormal },
                stitchMap: { value: textures.stitch },
                fabricColor: { value: new THREE.Color(finalFabricColor) },
                stitchColor: { value: new THREE.Color(materialProps.stitchColor) }
              },
              vertexShader,
              fragmentShader,
              side: THREE.DoubleSide
            });
            
            // Store reference for dynamic updates
            materialsRef.current.set(child.name, {
              material: child.material,
              type: 'premiumLeather',
              fabricColor: finalFabricColor,
              stitchColor: materialProps.stitchColor
            });
          // debug_texture handled by test box, skip chair model processing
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
      const newStitchColor = meshCustomization.stitchColor || stitchColor;
      
      if (materialData.type === 'carbon') {
        // Update carbon fiber shader uniforms
        if (materialData.fabricColor !== newFabricColor) {
          updateCarbonFiberUniforms(materialData.material, newFabricColor);
          materialData.fabricColor = newFabricColor;
        }
      } else if (materialData.type === 'debugTexture') {
        // Update debug texture colors separately
        let updated = false;
        
        // Debug current values
        console.log('DEBUG: Checking colors for debug_box:', {
          storedFabric: materialData.fabricColor,
          newFabric: newFabricColor,
          storedStitch: materialData.stitchColor, 
          newStitch: newStitchColor,
          hasUniforms: !!materialData.material.uniforms
        });
        
        // Update fabric color (affects base material color)
        if (materialData.fabricColor !== newFabricColor) {
          console.log('🔥 FABRIC COLOR CHANGE DETECTED!');
          if (materialData.material.uniforms && materialData.material.uniforms.fabricColor) {
            // Custom shader material
            materialData.material.uniforms.fabricColor.value.set(newFabricColor);
            materialData.material.needsUpdate = true;
            console.log('DEBUG: Updated shader fabric color to:', newFabricColor, materialData.material.uniforms.fabricColor.value);
          } else {
            // Standard material
            materialData.material.color.set(newFabricColor);
            console.log('DEBUG: Updated standard fabric color to:', newFabricColor);
          }
          materialData.fabricColor = newFabricColor;
          updated = true;
        }
        
        // Update stitch color (affects top PNG layer)
        if (materialData.stitchColor !== newStitchColor) {
          console.log('🔥 STITCH COLOR CHANGE DETECTED!');
          console.log('DEBUG: Changing stitch color from', materialData.stitchColor, 'to', newStitchColor);
          
          if (materialData.material.uniforms && materialData.material.uniforms.stitchColor) {
            // Custom shader material
            materialData.material.uniforms.stitchColor.value.set(newStitchColor);
            materialData.material.needsUpdate = true;
            console.log('DEBUG: Updated shader stitch color to:', newStitchColor);
            console.log('DEBUG: Shader stitch uniform now:', materialData.material.uniforms.stitchColor.value);
          } else {
            // Standard material with emissive
            materialData.material.emissive.set(newStitchColor);
            console.log('DEBUG: Updated standard emissive color to:', newStitchColor);
          }
          
          materialData.stitchColor = newStitchColor;
          updated = true;
        }
        
        if (updated && materialData.material.emissiveMap) {
          console.log('DEBUG: Both textures active - brick tinted by fabric, stitch tinted by stitch color');
        }
      } else if (materialData.type === 'premiumLeather') {
        // Update premium leather shader uniforms
        let updated = false;
        
        if (materialData.fabricColor !== newFabricColor) {
          materialData.material.uniforms.fabricColor.value.set(newFabricColor);
          materialData.fabricColor = newFabricColor;
          updated = true;
          console.log(`🪡 Updated premium leather fabric color to: ${newFabricColor}`);
        }
        
        if (materialData.stitchColor !== newStitchColor) {
          materialData.material.uniforms.stitchColor.value.set(newStitchColor);
          materialData.stitchColor = newStitchColor;
          updated = true;
          console.log(`🧵 Updated premium leather stitch color to: ${newStitchColor}`);
        }
        
        if (updated) {
          materialData.material.needsUpdate = true;
        }
      } else if (materialData.type === 'standard') {
        // Update standard material colors
        if (materialData.fabricColor !== newFabricColor) {
          materialData.material.color.set(newFabricColor);
          materialData.fabricColor = newFabricColor;
        }
        // Update emissive color for stitching on standard materials - only if they actually have stitching
        if (materialData.material.emissive && 
            materialData.material.emissiveMap && 
            materialData.stitchColor !== undefined && 
            materialData.stitchColor !== newStitchColor) {
          materialData.material.emissive.set(newStitchColor);
          materialData.stitchColor = newStitchColor;
        }
      }
    });
  }, [fabricColor, stitchColor, fabricType, meshCustomizations]);

  // Handle mesh highlighting
  useEffect(() => {
    console.log('🔦 Highlighting mesh:', highlightedMesh);
    
    if (highlightedMesh && materialsRef.current.has(highlightedMesh)) {
      const materialData = materialsRef.current.get(highlightedMesh);
      const material = materialData.material;
      
      console.log('🔦 Found material for highlighting:', {
        meshName: highlightedMesh,
        materialType: materialData.type,
        hasEmissive: !!material.emissive,
        isShaderMaterial: material.isShaderMaterial
      });
      
      // Store original material if not already stored
      if (!materialData.originalMaterial) {
        materialData.originalMaterial = material;
      }
      
      // Create a highlighting material
      const highlightMaterial = new THREE.MeshStandardMaterial({
        color: new THREE.Color(0x00ff00), // Bright green
        emissive: new THREE.Color(0x004400), // Dark green emissive
        emissiveIntensity: 0.3,
        transparent: true,
        opacity: 0.8
      });
      
      // Find the mesh and apply highlight material
      if (scene) {
        scene.traverse((child) => {
          if (child.isMesh && child.name === highlightedMesh) {
            child.material = highlightMaterial;
            console.log('🔦 Applied highlight material to:', highlightedMesh);
          }
        });
      }
    } else if (highlightedMesh) {
      console.log('🔦 Mesh not found in materials:', highlightedMesh, 'Available meshes:', Array.from(materialsRef.current.keys()));
    }
    
    // Cleanup function to restore original material
    return () => {
      if (highlightedMesh && materialsRef.current.has(highlightedMesh)) {
        const materialData = materialsRef.current.get(highlightedMesh);
        
        // Restore original material if it was stored
        if (materialData.originalMaterial && scene) {
          scene.traverse((child) => {
            if (child.isMesh && child.name === highlightedMesh) {
              child.material = materialData.originalMaterial;
              console.log('🔦 Restored original material for:', highlightedMesh);
            }
          });
        }
      }
    };
  }, [highlightedMesh]);

  // Removed automatic rotation - model is now static
  // You can control rotation manually with OrbitControls

  return (
    <>
      {fabricType === 'debug_texture' ? (
        // Show test box for debug texture
        testBoxRef.current && (
          <primitive
            ref={meshRef}
            object={testBoxRef.current}
            scale={[1, 1, 1]}
            position={[0, 0, 0]}
            rotation={[0, 0, 0]}
          />
        )
      ) : (
        // Show chair model for all other fabric types
        scene && (
          <primitive
            ref={meshRef}
            object={scene}
            scale={modelConfig?.scale || [1, 1, 1]}
            position={modelConfig?.position || [0.5, 0, 0]}
            rotation={modelConfig?.rotation || [0, 0, 0]}
          />
        )
      )}
    </>
  );
}

// Preload the model for better performance
useGLTF.preload('/assets/models/1/chair1_v03.glb');

export default Model3D;
