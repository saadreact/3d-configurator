import * as THREE from 'three';

/**
 * Creates a vinyl material with glossy synthetic appearance and stitching
 */
export const createVinylMaterial = (fabricColor, stitchColor, textures) => {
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
    
    // Procedural vinyl texture - subtle embossed pattern
    float vinylPattern(vec2 uv, float scale) {
      vec2 grid = uv * scale;
      vec2 gridId = floor(grid);
      vec2 gridUv = fract(grid);
      
      // Create subtle embossed pattern
      float pattern = sin(gridUv.x * 3.14159 * 8.0) * sin(gridUv.y * 3.14159 * 8.0);
      pattern = pattern * 0.5 + 0.5;
      
      // Add random variation
      float random = fract(sin(dot(gridId, vec2(12.9898, 78.233))) * 43758.5453);
      pattern *= 0.9 + 0.2 * random;
      
      return pattern;
    }
    
    void main() {
      // Base vinyl color
      vec3 baseVinylColor = fabricColor;
      
      // Generate subtle vinyl texture pattern
      float pattern1 = vinylPattern(vUv, 60.0);  // Fine pattern
      float pattern2 = vinylPattern(vUv, 30.0);  // Medium pattern
      
      // Combine patterns for realistic vinyl texture
      float combinedPattern = pattern1 * 0.7 + pattern2 * 0.3;
      
      // Apply pattern to base color - very subtle
      vec3 texturedVinyl = baseVinylColor * (0.95 + 0.05 * combinedPattern);
      
      // Vinyl lighting - glossy with strong specular
      vec3 normal = normalize(vNormal);
      vec3 lightDir = normalize(vec3(1.0, 1.0, 1.0));
      vec3 viewDir = normalize(cameraPosition - vWorldPosition);
      
      float NdotL = max(dot(normal, lightDir), 0.0);
      vec3 diffuse = texturedVinyl * NdotL * 0.7; // Moderate diffuse
      vec3 ambient = texturedVinyl * 0.25; // Lower ambient for glossy look
      
      // Strong specular for vinyl shine
      vec3 reflectDir = reflect(-lightDir, normal);
      float spec = pow(max(dot(viewDir, reflectDir), 0.0), 32.0); // High shininess
      vec3 specular = vec3(0.8, 0.8, 0.9) * spec * 0.4; // Blue-tinted specular
      
      vec3 vinylBase = ambient + diffuse + specular;
      
      // Apply AO
      vec2 aoUV = vec2(vUv.x, 1.0 - vUv.y);
      vec4 aoSample = texture2D(aoMap, aoUV);
      float aoIntensity = aoSample.r;
      vec3 afterAO = vinylBase * mix(0.5, 1.0, aoIntensity);
      
      // Apply stitching
      vec2 stitchUV = vec2(vUv.x, 1.0 - vUv.y);
      vec4 stitchSample = texture2D(stitchMap, stitchUV);
      
      float stitchAlpha = stitchSample.a;
      if (stitchAlpha < 0.01) {
        float stitchLuminance = dot(stitchSample.rgb, vec3(0.299, 0.587, 0.114));
        stitchAlpha = step(0.1, stitchLuminance) * (1.0 - step(0.9, stitchLuminance));
      }
      
      // Final result with stitching - stronger contrast for vinyl
      vec3 finalResult = mix(afterAO, stitchColor, stitchAlpha * 0.9);
      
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
      stitchColor: { value: new THREE.Color(stitchColor) }
    },
    vertexShader,
    fragmentShader,
    side: THREE.DoubleSide
  });
};

/**
 * Updates vinyl material uniforms for dynamic color changes
 */
export const updateVinylUniforms = (material, fabricColor, stitchColor) => {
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