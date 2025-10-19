import * as THREE from 'three';

/**
 * Creates a Brisa Distressed material - weathered, distressed leather appearance
 */
export const createBrisaDistressedMaterial = (fabricColor, stitchColor, textures) => {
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
    uniform sampler2D normalMap;
    uniform sampler2D roughnessMap;
    uniform sampler2D aoMap;
    uniform sampler2D stitchMap;
    uniform vec3 fabricColor;
    uniform vec3 stitchColor;
    varying vec2 vUv;
    varying vec3 vNormal;
    varying vec3 vWorldPosition;
    
    // Procedural distressed leather texture - aged, weathered appearance
    float distressedPattern(vec2 uv, float scale) {
      vec2 grid = uv * scale;
      vec2 gridId = floor(grid);
      vec2 gridUv = fract(grid);
      
      // Create irregular, weathered pattern
      float noise1 = fract(sin(dot(gridId, vec2(12.9898, 78.233))) * 43758.5453);
      float noise2 = fract(sin(dot(gridId + vec2(1.3, 2.7), vec2(93.9898, 67.345))) * 43758.5453);
      float noise3 = fract(sin(dot(gridId + vec2(5.1, 1.9), vec2(57.123, 41.789))) * 43758.5453);
      
      // Combine for aged appearance with high variation
      float pattern = (noise1 * 0.6 + noise2 * 0.3 + noise3 * 0.1);
      
      // Add wear marks and scratches
      float wearMark1 = smoothstep(0.3, 0.7, sin(gridUv.x * 15.0 + noise1 * 10.0));
      float wearMark2 = smoothstep(0.4, 0.8, sin(gridUv.y * 12.0 + noise2 * 8.0));
      
      // Combine wear with base pattern
      return pattern * (0.7 + 0.3 * wearMark1 * wearMark2);
    }
    
    void main() {
      // Base distressed leather color
      vec3 baseDistressedColor = fabricColor;
      
      // Generate distressed/weathered pattern
      float distress1 = distressedPattern(vUv, 80.0);   // Fine distressing
      float distress2 = distressedPattern(vUv, 40.0);   // Medium distressing
      float distress3 = distressedPattern(vUv, 20.0);   // Coarse distressing
      
      // Combine distressed patterns for aged leather appearance
      float combinedDistress = distress1 * 0.4 + distress2 * 0.4 + distress3 * 0.2;
      
      // Apply heavy distressing variation to base color
      vec3 distressedLeather = baseDistressedColor * (0.6 + 0.4 * combinedDistress);
      
      // Add darker worn areas (distressing typically darkens leather)
      vec3 wornAreas = baseDistressedColor * 0.4;
      distressedLeather = mix(wornAreas, distressedLeather, 0.7 + 0.3 * combinedDistress);
      
      // Distressed leather lighting - more matte, less reflective
      vec3 normal = normalize(vNormal);
      vec3 lightDir = normalize(vec3(1.0, 1.0, 1.0));
      vec3 viewDir = normalize(cameraPosition - vWorldPosition);
      
      float NdotL = max(dot(normal, lightDir), 0.0);
      vec3 diffuse = distressedLeather * NdotL * 0.85; // High diffuse for matte look
      vec3 ambient = distressedLeather * 0.4; // Higher ambient for worn look
      
      // Minimal specular for aged/worn appearance
      vec3 reflectDir = reflect(-lightDir, normal);
      float spec = pow(max(dot(viewDir, reflectDir), 0.0), 8.0 + 6.0 * combinedDistress);
      vec3 specular = vec3(0.05, 0.04, 0.03) * spec * (0.5 + 0.5 * combinedDistress); // Warm, muted specular
      
      vec3 distressedBase = ambient + diffuse + specular;
      
      // Apply AO with enhanced effect for worn appearance
      vec2 aoUV = vec2(vUv.x, 1.0 - vUv.y);
      vec4 aoSample = texture2D(aoMap, aoUV);
      float aoIntensity = aoSample.r;
      vec3 afterAO = distressedBase * mix(0.3, 1.0, aoIntensity); // Stronger AO for aged look
      
      // Apply stitching - distressed leather often has worn, less prominent stitching
      vec2 stitchUV = vec2(vUv.x, 1.0 - vUv.y);
      vec4 stitchSample = texture2D(stitchMap, stitchUV);
      
      float stitchAlpha = stitchSample.a;
      if (stitchAlpha < 0.01) {
        float stitchLuminance = dot(stitchSample.rgb, vec3(0.299, 0.587, 0.114));
        stitchAlpha = step(0.1, stitchLuminance) * (1.0 - step(0.9, stitchLuminance));
      }
      
      // Apply worn stitching effect
      float stitchWear = 0.5 + 0.5 * combinedDistress; // Stitching fades with distressing
      
      // Final result with aged stitching
      vec3 finalResult = mix(afterAO, stitchColor, stitchAlpha * 0.6 * stitchWear); // Faded stitching
      
      gl_FragColor = vec4(finalResult, 1.0);
    }
  `;
  
  return new THREE.ShaderMaterial({
    uniforms: {
      normalMap: { value: textures.normal || null },
      roughnessMap: { value: textures.roughness || null },
      aoMap: { value: textures.ao },
      stitchMap: { value: textures.stitch },
      fabricColor: { value: new THREE.Color(fabricColor) },
      stitchColor: { value: new THREE.Color(stitchColor || '#ffffff') }
    },
    vertexShader,
    fragmentShader,
    side: THREE.DoubleSide
  });
};

/**
 * Updates Brisa Distressed material uniforms for dynamic color changes
 */
export const updateBrisaDistressedUniforms = (material, fabricColor, stitchColor) => {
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