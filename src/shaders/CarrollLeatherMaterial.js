import * as THREE from 'three';

/**
 * Creates a Carroll Leather material - authentic, premium leather with natural characteristics
 */
export const createCarrollLeatherMaterial = (fabricColor, stitchColor, textures) => {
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
    
    // Procedural natural leather grain - organic, irregular patterns
    float naturalLeatherGrain(vec2 uv, float scale) {
      vec2 grid = uv * scale;
      vec2 gridId = floor(grid);
      vec2 gridUv = fract(grid);
      
      // Create natural, irregular leather grain
      float random1 = fract(sin(dot(gridId, vec2(12.9898, 78.233))) * 43758.5453);
      float random2 = fract(sin(dot(gridId + vec2(3.7, 1.1), vec2(93.9898, 67.345))) * 43758.5453);
      float random3 = fract(sin(dot(gridId + vec2(7.3, 4.9), vec2(57.123, 41.789))) * 43758.5453);
      
      // Natural leather has organic, flowing patterns
      vec2 offset = vec2(random1, random2) * 0.5;
      vec2 naturalUV = gridUv + offset;
      
      // Create organic pore-like structures
      float porePattern = sin(naturalUV.x * 8.0 + random1 * 6.28) * sin(naturalUV.y * 7.0 + random2 * 6.28);
      porePattern = porePattern * 0.5 + 0.5;
      
      // Add natural variation
      float naturalVariation = (random1 + random2 + random3) / 3.0;
      
      return mix(porePattern, naturalVariation, 0.4);
    }
    
    void main() {
      // Base Carroll leather color
      vec3 baseLeatherColor = fabricColor;
      
      // Generate natural leather grain at multiple scales
      float grain1 = naturalLeatherGrain(vUv, 120.0);  // Fine grain
      float grain2 = naturalLeatherGrain(vUv, 60.0);   // Medium grain
      float grain3 = naturalLeatherGrain(vUv, 30.0);   // Coarse grain
      
      // Combine grains for natural leather appearance
      float combinedGrain = grain1 * 0.5 + grain2 * 0.3 + grain3 * 0.2;
      
      // Apply natural grain variation to base color
      vec3 naturalLeather = baseLeatherColor * (0.8 + 0.2 * combinedGrain);
      
      // Natural leather lighting - warm, rich appearance
      vec3 normal = normalize(vNormal);
      vec3 lightDir = normalize(vec3(1.0, 1.0, 1.0));
      vec3 viewDir = normalize(cameraPosition - vWorldPosition);
      
      float NdotL = max(dot(normal, lightDir), 0.0);
      vec3 diffuse = naturalLeather * NdotL * 0.8; // Rich diffuse reflection
      vec3 ambient = naturalLeather * 0.35; // Warm ambient
      
      // Natural leather specular - warm, subtle sheen
      vec3 reflectDir = reflect(-lightDir, normal);
      float spec = pow(max(dot(viewDir, reflectDir), 0.0), 16.0 + 12.0 * combinedGrain);
      vec3 specular = vec3(0.15, 0.12, 0.09) * spec * (0.8 + 0.4 * combinedGrain); // Warm leather specular
      
      vec3 leatherBase = ambient + diffuse + specular;
      
      // Apply AO with natural leather characteristics
      vec2 aoUV = vec2(vUv.x, 1.0 - vUv.y);
      vec4 aoSample = texture2D(aoMap, aoUV);
      float aoIntensity = aoSample.r;
      vec3 afterAO = leatherBase * mix(0.4, 1.0, aoIntensity);
      
      // Apply Diamond Normal layer (natural leather patterns)
      vec2 diamondUV = vec2(vUv.x, 1.0 - vUv.y);
      vec4 diamondSample = texture2D(diamondNormalMap, diamondUV);
      
      // Detect leather pattern areas
      float diamondLuminance = dot(diamondSample.rgb, vec3(0.299, 0.587, 0.114));
      float diamondMask = 1.0 - step(0.85, diamondLuminance);
      
      // Blend natural leather pattern
      vec3 afterDiamond = mix(afterAO, diamondSample.rgb * afterAO, diamondMask * 0.6);
      
      // Apply stitching - Carroll leather has traditional, high-quality stitching
      vec2 stitchUV = vec2(vUv.x, 1.0 - vUv.y);
      vec4 stitchSample = texture2D(stitchMap, stitchUV);
      
      float stitchAlpha = stitchSample.a;
      if (stitchAlpha < 0.01) {
        float stitchLuminance = dot(stitchSample.rgb, vec3(0.299, 0.587, 0.114));
        stitchAlpha = step(0.1, stitchLuminance) * (1.0 - step(0.9, stitchLuminance));
      }
      
      // Final result with premium stitching
      vec3 finalResult = mix(afterDiamond, stitchColor, stitchAlpha * 0.85); // Quality stitching
      
      gl_FragColor = vec4(finalResult, 1.0);
    }
  `;
  
  return new THREE.ShaderMaterial({
    uniforms: {
      aoMap: { value: textures.ao },
      diamondNormalMap: { value: textures.diamondNormal },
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
 * Updates Carroll Leather material uniforms for dynamic color changes
 */
export const updateCarrollLeatherUniforms = (material, fabricColor, stitchColor) => {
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