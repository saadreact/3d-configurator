import * as THREE from 'three';

/**
 * Creates a cloth/fabric material with woven texture and stitching support
 */
export const createClothMaterial = (fabricColor, stitchColor, textures) => {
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
    uniform sampler2D normalMap;
    uniform sampler2D roughnessMap;
    uniform sampler2D aoMap;
    uniform sampler2D stitchMap;
    uniform vec3 fabricColor;
    uniform vec3 stitchColor;
    varying vec2 vUv;
    varying vec3 vNormal;
    varying vec3 vWorldPosition;
    
    // Procedural cloth weave pattern
    float clothWeave(vec2 uv, float scale) {
      vec2 grid = uv * scale;
      vec2 gridId = floor(grid);
      vec2 gridUv = fract(grid);
      
      // Create warp and weft threads
      float warp = sin(gridUv.x * 3.14159 * 4.0) * 0.5 + 0.5;
      float weft = sin(gridUv.y * 3.14159 * 4.0) * 0.5 + 0.5;
      
      // Create weave pattern - threads going over and under
      float checker = mod(gridId.x + gridId.y, 2.0);
      float weave = mix(warp, weft, checker);
      
      // Add thread variation
      float random = fract(sin(dot(gridId, vec2(12.9898, 78.233))) * 43758.5453);
      weave *= 0.8 + 0.4 * random;
      
      return weave;
    }
    
    void main() {
      // Base fabric color
      vec3 baseFabricColor = fabricColor;
      
      // Generate procedural cloth weave pattern
      float weave1 = clothWeave(vUv, 80.0);  // Fine weave
      float weave2 = clothWeave(vUv, 40.0);  // Medium weave
      float weave3 = clothWeave(vUv, 20.0);  // Coarse weave
      
      // Combine weaves for realistic fabric texture
      float combinedWeave = weave1 * 0.5 + weave2 * 0.3 + weave3 * 0.2;
      
      // Apply weave pattern to base color
      vec3 wovenFabric = baseFabricColor * (0.7 + 0.3 * combinedWeave);
      
      // Cloth lighting (softer than leather)
      vec3 normal = normalize(vNormal);
      vec3 lightDir = normalize(vec3(1.0, 1.0, 1.0));
      vec3 viewDir = normalize(cameraPosition - vWorldPosition);
      
      float NdotL = max(dot(normal, lightDir), 0.0);
      vec3 diffuse = wovenFabric * NdotL * 0.9; // Higher diffuse for fabric
      vec3 ambient = wovenFabric * 0.4; // Higher ambient for softer look
      
      // Minimal specular for matte fabric
      vec3 reflectDir = reflect(-lightDir, normal);
      float spec = pow(max(dot(viewDir, reflectDir), 0.0), 4.0); // Very low shininess
      vec3 specular = vec3(0.05, 0.05, 0.05) * spec * 0.3; // Very subtle specular
      
      vec3 fabricBase = ambient + diffuse + specular;
      
      // Apply textures if available
      vec4 baseTexSample = texture2D(baseTexture, vUv);
      if (length(baseTexSample.rgb) > 0.1) {
        // Use base texture to modulate the woven pattern
        fabricBase *= mix(vec3(1.0), baseTexSample.rgb, 0.3);
      }
      
      // Apply AO for depth
      vec2 aoUV = vec2(vUv.x, 1.0 - vUv.y);
      vec4 aoSample = texture2D(aoMap, aoUV);
      float aoIntensity = aoSample.r;
      vec3 afterAO = fabricBase * mix(0.6, 1.0, aoIntensity); // Softer AO for fabric
      
      // Apply stitching
      vec2 stitchUV = vec2(vUv.x, 1.0 - vUv.y);
      vec4 stitchSample = texture2D(stitchMap, stitchUV);
      
      float stitchAlpha = stitchSample.a;
      if (stitchAlpha < 0.01) {
        float stitchLuminance = dot(stitchSample.rgb, vec3(0.299, 0.587, 0.114));
        stitchAlpha = step(0.1, stitchLuminance) * (1.0 - step(0.9, stitchLuminance));
      }
      
      // Final result with stitching
      vec3 finalResult = mix(afterAO, stitchColor, stitchAlpha * 0.6); // Lighter stitch blend for fabric
      
      gl_FragColor = vec4(finalResult, 1.0);
    }
  `;
  
  return new THREE.ShaderMaterial({
    uniforms: {
      baseTexture: { value: textures.baseColor || null },
      normalMap: { value: textures.normal || null },
      roughnessMap: { value: textures.roughness || null },
      aoMap: { value: textures.ao },
      stitchMap: { value: textures.stitch },
      fabricColor: { value: new THREE.Color(fabricColor) },
      stitchColor: { value: new THREE.Color(stitchColor) }
    },
    vertexShader,
    fragmentShader,
    side: THREE.DoubleSide
  });
};

/**
 * Updates cloth material uniforms for dynamic color changes
 */
export const updateClothUniforms = (material, fabricColor, stitchColor) => {
  if (material.uniforms) {
    if (fabricColor) {
      material.uniforms.fabricColor.value.set(fabricColor);
    }
    if (stitchColor) {
      material.uniforms.stitchColor.value.set(stitchColor);
    }
    material.needsUpdate = true;
  }
};