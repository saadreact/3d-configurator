import * as THREE from 'three';

/**
 * Creates a premium leather material with procedural grain and stitching support
 */
export const createLeatherMaterial = (fabricColor, stitchColor, textures) => {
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
  
  return new THREE.ShaderMaterial({
    uniforms: {
      aoMap: { value: textures.ao },
      diamondNormalMap: { value: textures.diamondNormal },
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
 * Updates leather material uniforms for dynamic color changes
 */
export const updateLeatherUniforms = (material, fabricColor, stitchColor) => {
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