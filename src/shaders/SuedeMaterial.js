import * as THREE from 'three';

/**
 * Creates a suede material with soft, matte texture and optional stitching
 */
export const createSuedeMaterial = (fabricColor, stitchColor, textures) => {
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
    
    // Procedural suede texture - very fine, random pattern
    float suedeFuzz(vec2 uv, float scale) {
      vec2 st = uv * scale;
      
      // Multiple noise layers for soft suede texture
      float noise1 = fract(sin(dot(st, vec2(12.9898, 78.233))) * 43758.5453);
      float noise2 = fract(sin(dot(st + 0.1, vec2(78.233, 12.9898))) * 43758.5453);
      float noise3 = fract(sin(dot(st + 0.3, vec2(35.467, 89.123))) * 43758.5453);
      
      // Combine noises for soft, fuzzy appearance
      return (noise1 + noise2 + noise3) / 3.0;
    }
    
    void main() {
      // Base suede color
      vec3 baseSuedeColor = fabricColor;
      
      // Generate soft suede texture
      float fuzz1 = suedeFuzz(vUv, 200.0);  // Fine fuzz
      float fuzz2 = suedeFuzz(vUv, 100.0);  // Medium fuzz
      float fuzz3 = suedeFuzz(vUv, 50.0);   // Coarse fuzz
      
      // Combine for realistic suede appearance
      float combinedFuzz = fuzz1 * 0.6 + fuzz2 * 0.3 + fuzz3 * 0.1;
      
      // Apply fuzz to base color - very subtle variation
      vec3 fuzzySuede = baseSuedeColor * (0.9 + 0.1 * combinedFuzz);
      
      // Suede lighting - very matte, no specular
      vec3 normal = normalize(vNormal);
      vec3 lightDir = normalize(vec3(1.0, 1.0, 1.0));
      
      float NdotL = max(dot(normal, lightDir), 0.0);
      vec3 diffuse = fuzzySuede * NdotL * 0.85; // Soft diffuse
      vec3 ambient = fuzzySuede * 0.5; // High ambient for soft look
      
      // No specular for suede - it's completely matte
      vec3 suedelBase = ambient + diffuse;
      
      // Apply AO for depth
      vec2 aoUV = vec2(vUv.x, 1.0 - vUv.y);
      vec4 aoSample = texture2D(aoMap, aoUV);
      float aoIntensity = aoSample.r;
      vec3 afterAO = suedelBase * mix(0.7, 1.0, aoIntensity); // Very soft AO
      
      // Apply stitching (optional for suede)
      vec2 stitchUV = vec2(vUv.x, 1.0 - vUv.y);
      vec4 stitchSample = texture2D(stitchMap, stitchUV);
      
      float stitchAlpha = stitchSample.a;
      if (stitchAlpha < 0.01) {
        float stitchLuminance = dot(stitchSample.rgb, vec3(0.299, 0.587, 0.114));
        stitchAlpha = step(0.1, stitchLuminance) * (1.0 - step(0.9, stitchLuminance));
      }
      
      // Final result with subtle stitching blend for suede
      vec3 finalResult = mix(afterAO, stitchColor, stitchAlpha * 0.4); // Very subtle for suede
      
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
 * Updates suede material uniforms for dynamic color changes
 */
export const updateSuedeUniforms = (material, fabricColor, stitchColor) => {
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
