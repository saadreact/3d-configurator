import * as THREE from 'three';

/**
 * Creates a Miami Vinyl material - premium marine-grade vinyl with high gloss and durability
 */
export const createMiamiVinylMaterial = (fabricColor, stitchColor, textures) => {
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
    
    // Procedural marine vinyl texture - smooth with subtle grain
    float marineVinylGrain(vec2 uv, float scale) {
      vec2 grid = uv * scale;
      vec2 gridId = floor(grid);
      vec2 gridUv = fract(grid);
      
      // Create very subtle marine vinyl grain pattern
      float noise1 = fract(sin(dot(gridId, vec2(12.9898, 78.233))) * 43758.5453);
      float noise2 = fract(sin(dot(gridId + vec2(1.0, 1.0), vec2(93.9898, 67.345))) * 43758.5453);
      
      // Smooth vinyl surface with minimal texture
      float grain = mix(noise1, noise2, smoothstep(0.0, 1.0, gridUv.x));
      return grain;
    }
    
    void main() {
      // Base marine vinyl color
      vec3 baseVinylColor = fabricColor;
      
      // Generate very subtle grain pattern for marine vinyl
      float grain1 = marineVinylGrain(vUv, 150.0);  // Ultra fine grain
      float grain2 = marineVinylGrain(vUv, 75.0);   // Fine grain
      
      // Combine grains for smooth marine vinyl appearance
      float combinedGrain = grain1 * 0.7 + grain2 * 0.3;
      
      // Apply minimal grain to base color - marine vinyl is very smooth
      vec3 texturedVinyl = baseVinylColor * (0.98 + 0.02 * combinedGrain);
      
      // Marine vinyl lighting - high gloss, very reflective
      vec3 normal = normalize(vNormal);
      vec3 lightDir = normalize(vec3(1.0, 1.0, 1.0));
      vec3 viewDir = normalize(cameraPosition - vWorldPosition);
      
      float NdotL = max(dot(normal, lightDir), 0.0);
      vec3 diffuse = texturedVinyl * NdotL * 0.6; // Lower diffuse for glossy look
      vec3 ambient = texturedVinyl * 0.2; // Low ambient for high contrast
      
      // Very strong specular for marine vinyl high gloss
      vec3 reflectDir = reflect(-lightDir, normal);
      float spec = pow(max(dot(viewDir, reflectDir), 0.0), 64.0); // Very high shininess
      vec3 specular = vec3(1.0, 1.0, 1.0) * spec * 0.6; // Bright white specular
      
      vec3 vinylBase = ambient + diffuse + specular;
      
      // Apply AO
      vec2 aoUV = vec2(vUv.x, 1.0 - vUv.y);
      vec4 aoSample = texture2D(aoMap, aoUV);
      float aoIntensity = aoSample.r;
      vec3 afterAO = vinylBase * mix(0.4, 1.0, aoIntensity);
      
      // Apply stitching - marine vinyl often has strong contrast stitching
      vec2 stitchUV = vec2(vUv.x, 1.0 - vUv.y);
      vec4 stitchSample = texture2D(stitchMap, stitchUV);
      
      float stitchAlpha = stitchSample.a;
      if (stitchAlpha < 0.01) {
        float stitchLuminance = dot(stitchSample.rgb, vec3(0.299, 0.587, 0.114));
        stitchAlpha = step(0.1, stitchLuminance) * (1.0 - step(0.9, stitchLuminance));
      }
      
      // Final result with strong stitching contrast for marine vinyl
      vec3 finalResult = mix(afterAO, stitchColor, stitchAlpha * 0.95); // Very strong stitching
      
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
 * Updates Miami Vinyl material uniforms for dynamic color changes
 */
export const updateMiamiVinylUniforms = (material, fabricColor, stitchColor) => {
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