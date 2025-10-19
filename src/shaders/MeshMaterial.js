import * as THREE from 'three';

/**
 * Creates a mesh material with breathable mesh pattern and optional stitching
 */
export const createMeshMaterial = (fabricColor, stitchColor, textures) => {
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
    
    // Procedural mesh pattern - holes and threads
    float meshPattern(vec2 uv, float scale) {
      vec2 grid = uv * scale;
      vec2 gridId = floor(grid);
      vec2 gridUv = fract(grid);
      
      // Create diamond mesh pattern
      float diamond = abs(gridUv.x - 0.5) + abs(gridUv.y - 0.5);
      float hole = 1.0 - smoothstep(0.3, 0.5, diamond);
      
      // Create thread pattern
      float thread = smoothstep(0.45, 0.55, diamond) * (1.0 - smoothstep(0.55, 0.65, diamond));
      
      // Combine hole and thread
      return hole * 0.3 + thread * 1.0; // Holes are darker, threads are visible
    }
    
    void main() {
      // Base mesh color
      vec3 baseMeshColor = fabricColor;
      
      // Generate mesh pattern at multiple scales
      float mesh1 = meshPattern(vUv, 40.0);  // Fine mesh
      float mesh2 = meshPattern(vUv, 20.0);  // Coarse mesh
      
      // Combine mesh patterns
      float combinedMesh = mesh1 * 0.7 + mesh2 * 0.3;
      
      // Apply mesh pattern to base color
      vec3 texturedMesh = baseMeshColor * (0.4 + 0.6 * combinedMesh);
      
      // Mesh lighting - matte with subtle specular
      vec3 normal = normalize(vNormal);
      vec3 lightDir = normalize(vec3(1.0, 1.0, 1.0));
      vec3 viewDir = normalize(cameraPosition - vWorldPosition);
      
      float NdotL = max(dot(normal, lightDir), 0.0);
      vec3 diffuse = texturedMesh * NdotL * 0.8;
      vec3 ambient = texturedMesh * 0.4;
      
      // Very subtle specular for synthetic mesh
      vec3 reflectDir = reflect(-lightDir, normal);
      float spec = pow(max(dot(viewDir, reflectDir), 0.0), 8.0);
      vec3 specular = vec3(0.1, 0.1, 0.1) * spec * 0.2;
      
      vec3 meshBase = ambient + diffuse + specular;
      
      // Apply AO
      vec2 aoUV = vec2(vUv.x, 1.0 - vUv.y);
      vec4 aoSample = texture2D(aoMap, aoUV);
      float aoIntensity = aoSample.r;
      vec3 afterAO = meshBase * mix(0.6, 1.0, aoIntensity);
      
      // Apply stitching (reinforcement threads on mesh)
      vec2 stitchUV = vec2(vUv.x, 1.0 - vUv.y);
      vec4 stitchSample = texture2D(stitchMap, stitchUV);
      
      float stitchAlpha = stitchSample.a;
      if (stitchAlpha < 0.01) {
        float stitchLuminance = dot(stitchSample.rgb, vec3(0.299, 0.587, 0.114));
        stitchAlpha = step(0.1, stitchLuminance) * (1.0 - step(0.9, stitchLuminance));
      }
      
      // Final result with stitching (reinforcement threads)
      vec3 finalResult = mix(afterAO, stitchColor, stitchAlpha * 0.7); // Moderate blend for mesh
      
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
 * Updates mesh material uniforms for dynamic color changes
 */
export const updateMeshUniforms = (material, fabricColor, stitchColor) => {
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
