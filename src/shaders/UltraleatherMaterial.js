import * as THREE from 'three';

/**
 * Creates an Ultraleather material - premium synthetic leather with consistent texture
 */
export const createUltraleatherMaterial = (fabricColor, stitchColor, textures) => {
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
    
    // Procedural Ultraleather texture - consistent synthetic leather grain
    float ultraleatherGrain(vec2 uv, float scale) {
      vec2 grid = uv * scale;
      vec2 gridId = floor(grid);
      vec2 gridUv = fract(grid);
      
      // Create consistent synthetic leather pattern
      float noise1 = fract(sin(dot(gridId, vec2(12.9898, 78.233))) * 43758.5453);
      float noise2 = fract(sin(dot(gridId + vec2(1.0, 0.0), vec2(78.233, 12.9898))) * 43758.5453);
      float noise3 = fract(sin(dot(gridId + vec2(0.0, 1.0), vec2(35.467, 89.123))) * 43758.5453);
      
      // Combine for synthetic leather appearance - more uniform than natural leather
      float pattern = (noise1 + noise2 + noise3) / 3.0;
      
      // Add subtle geometric pattern typical of synthetic leather
      float geometric = sin(gridUv.x * 6.28) * sin(gridUv.y * 6.28) * 0.5 + 0.5;
      
      return mix(pattern, geometric, 0.3);
    }
    
    void main() {
      // Base Ultraleather color
      vec3 baseUltraleatherColor = fabricColor;
      
      // Generate synthetic leather grain pattern
      float grain1 = ultraleatherGrain(vUv, 200.0);  // Fine grain
      float grain2 = ultraleatherGrain(vUv, 100.0);  // Medium grain
      float grain3 = ultraleatherGrain(vUv, 50.0);   // Coarse grain
      
      // Combine grains for consistent Ultraleather appearance
      float combinedGrain = grain1 * 0.5 + grain2 * 0.3 + grain3 * 0.2;
      
      // Apply grain to base color - synthetic leather has moderate texture variation
      vec3 texturedUltraleather = baseUltraleatherColor * (0.9 + 0.1 * combinedGrain);
      
      // Ultraleather lighting - semi-gloss, professional appearance
      vec3 normal = normalize(vNormal);
      vec3 lightDir = normalize(vec3(1.0, 1.0, 1.0));
      vec3 viewDir = normalize(cameraPosition - vWorldPosition);
      
      float NdotL = max(dot(normal, lightDir), 0.0);
      vec3 diffuse = texturedUltraleather * NdotL * 0.75; // Good diffuse reflection
      vec3 ambient = texturedUltraleather * 0.3; // Moderate ambient
      
      // Moderate specular for synthetic leather semi-gloss
      vec3 reflectDir = reflect(-lightDir, normal);
      float spec = pow(max(dot(viewDir, reflectDir), 0.0), 24.0); // Medium shininess
      vec3 specular = vec3(0.3, 0.3, 0.35) * spec * (0.7 + 0.3 * combinedGrain); // Cool-tinted specular
      
      vec3 ultraleatherBase = ambient + diffuse + specular;
      
      // Apply AO
      vec2 aoUV = vec2(vUv.x, 1.0 - vUv.y);
      vec4 aoSample = texture2D(aoMap, aoUV);
      float aoIntensity = aoSample.r;
      vec3 afterAO = ultraleatherBase * mix(0.5, 1.0, aoIntensity);
      
      // Apply stitching - Ultraleather typically has precise, consistent stitching
      vec2 stitchUV = vec2(vUv.x, 1.0 - vUv.y);
      vec4 stitchSample = texture2D(stitchMap, stitchUV);
      
      float stitchAlpha = stitchSample.a;
      if (stitchAlpha < 0.01) {
        float stitchLuminance = dot(stitchSample.rgb, vec3(0.299, 0.587, 0.114));
        stitchAlpha = step(0.1, stitchLuminance) * (1.0 - step(0.9, stitchLuminance));
      }
      
      // Final result with clean, professional stitching
      vec3 finalResult = mix(afterAO, stitchColor, stitchAlpha * 0.85); // Clean stitching blend
      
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
 * Updates Ultraleather material uniforms for dynamic color changes
 */
export const updateUltraleatherUniforms = (material, fabricColor, stitchColor) => {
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