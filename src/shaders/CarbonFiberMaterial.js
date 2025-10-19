import * as THREE from 'three';

/**
 * Creates a custom shader material with carbon fiber weave pattern
 * Generates the characteristic crosshatch/checkerboard pattern of carbon fiber
 */
export const createCarbonFiberMaterial = (baseColor, stitchColor, textures) => {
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
    uniform vec3 baseColor;
    uniform vec3 stitchColor;
    uniform sampler2D stitchMap;
    uniform float weaveScale;
    uniform float weaveContrast;
    uniform float glossiness;
    
    varying vec2 vUv;
    varying vec3 vNormal;
    varying vec3 vWorldPosition;
    
    // Carbon fiber weave pattern
    float carbonWeave(vec2 uv, float scale) {
      vec2 scaledUV = uv * scale;
      
      // Create the basic weave grid
      vec2 grid = fract(scaledUV);
      vec2 gridID = floor(scaledUV);
      
      // Alternate the weave direction every other cell
      float checker = mod(gridID.x + gridID.y, 2.0);
      
      // Create fiber strands in each direction
      float horizontal = smoothstep(0.1, 0.9, grid.y) * smoothstep(0.9, 0.1, grid.y);
      float vertical = smoothstep(0.1, 0.9, grid.x) * smoothstep(0.9, 0.1, grid.x);
      
      // Alternate which direction is on top
      float weave = mix(horizontal, vertical, checker);
      
      // Add some fiber texture within each strand
      vec2 fiberUV = grid * 20.0;
      float fiberNoise = sin(fiberUV.x) * sin(fiberUV.y) * 0.1;
      weave += fiberNoise;
      
      return weave;
    }
    
    void main() {
      // Use world position instead of UV coordinates for pattern
      // This works even with poor UV mapping
      vec3 worldPos = vWorldPosition;
      
      // Scale the world position to create pattern
      vec2 patternUV = worldPos.xy * 50.0; // Adjust scale as needed
      
      // Simple carbon fiber weave using world coordinates
      vec2 grid = fract(patternUV);
      vec2 gridID = floor(patternUV);
      
      // Create checkerboard for alternating weave
      float checker = mod(gridID.x + gridID.y, 2.0);
      
      // Create fiber strands
      float horizontal = smoothstep(0.2, 0.8, grid.y) * smoothstep(0.8, 0.2, grid.y);
      float vertical = smoothstep(0.2, 0.8, grid.x) * smoothstep(0.8, 0.2, grid.x);
      
      // Alternate weave direction
      float weave = mix(horizontal, vertical, checker);
      
      // Create carbon fiber colors
      vec3 darkFiber = baseColor * 0.2;  // Very dark
      vec3 lightFiber = baseColor * 0.7;  // Lighter
      
      vec3 finalColor = mix(darkFiber, lightFiber, weave);
      
      // Add carbon fiber gloss
      vec3 viewDir = normalize(cameraPosition - vWorldPosition);
      float fresnel = pow(1.0 - max(dot(viewDir, normalize(vNormal)), 0.0), 2.0);
      finalColor += vec3(0.1, 0.15, 0.2) * fresnel * glossiness;
      
      // Apply stitching (binding threads for carbon fiber)
      vec2 stitchUV = vec2(vUv.x, 1.0 - vUv.y);
      vec4 stitchSample = texture2D(stitchMap, stitchUV);
      
      float stitchAlpha = stitchSample.a;
      if (stitchAlpha < 0.01) {
        float stitchLuminance = dot(stitchSample.rgb, vec3(0.299, 0.587, 0.114));
        stitchAlpha = step(0.1, stitchLuminance) * (1.0 - step(0.9, stitchLuminance));
      }
      
      // Final result with stitching (binding threads)
      vec3 finalResult = mix(finalColor, stitchColor, stitchAlpha * 0.8); // Strong for carbon
      
      gl_FragColor = vec4(finalResult, 1.0);
    }
  `;

  return new THREE.ShaderMaterial({
    uniforms: {
      baseColor: { value: new THREE.Color(baseColor) },
      stitchColor: { value: new THREE.Color(stitchColor || '#ffffff') },
      stitchMap: { value: textures?.stitch || null },
      weaveScale: { value: 15.0 }, // Pattern density
      weaveContrast: { value: 0.6 }, // How visible the weave is
      glossiness: { value: 0.4 }, // Glossy reflection strength
    },
    vertexShader,
    fragmentShader,
    side: THREE.DoubleSide,
  });
};

/**
 * Updates carbon fiber material uniforms for dynamic color changes
 */
export const updateCarbonFiberUniforms = (material, baseColor, stitchColor) => {
  if (material.uniforms) {
    if (baseColor) {
      material.uniforms.baseColor.value.set(baseColor);
    }
    if (stitchColor) {
      material.uniforms.stitchColor.value.set(stitchColor);
    }
    material.needsUpdate = true;
  }
};
