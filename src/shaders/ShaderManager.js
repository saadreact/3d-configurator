import { createLeatherMaterial, updateLeatherUniforms } from './LeatherMaterial';
import { createClothMaterial, updateClothUniforms } from './ClothMaterial';
import { createSuedeMaterial, updateSuedeUniforms } from './SuedeMaterial';
import { createVinylMaterial, updateVinylUniforms } from './VinylMaterial';
import { createMeshMaterial, updateMeshUniforms } from './MeshMaterial';
import { createCarbonFiberMaterial, updateCarbonFiberUniforms } from './CarbonFiberMaterial';
import { createMiamiVinylMaterial, updateMiamiVinylUniforms } from './MiamiVinylMaterial';
import { createUltraleatherMaterial, updateUltraleatherUniforms } from './UltraleatherMaterial';
import { createBrisaDistressedMaterial, updateBrisaDistressedUniforms } from './BrisaDistressedMaterial';
import { createCarrollLeatherMaterial, updateCarrollLeatherUniforms } from './CarrollLeatherMaterial';
import { patternLoader } from '../utils/PatternLoader';

/**
 * Central shader manager for all fabric types
 * Handles creation and updates of different fabric shaders with dynamic patterns
 */
export class ShaderManager {
  static copySamplerSettings(targetTex, sourceTex) {
    if (!targetTex || !sourceTex) return;
    targetTex.wrapS = sourceTex.wrapS;
    targetTex.wrapT = sourceTex.wrapT;
    targetTex.magFilter = sourceTex.magFilter;
    targetTex.minFilter = sourceTex.minFilter;
    targetTex.anisotropy = sourceTex.anisotropy || targetTex.anisotropy;
    targetTex.offset.copy(sourceTex.offset);
    targetTex.repeat.copy(sourceTex.repeat);
    targetTex.center?.copy?.(sourceTex.center || { x: 0, y: 0 });
    targetTex.rotation = sourceTex.rotation || 0;
    // Ensure flipY matches how other textures are configured
    targetTex.flipY = sourceTex.flipY;
    // Match color space/encoding
    if (targetTex.colorSpace !== undefined && sourceTex.colorSpace !== undefined) {
      targetTex.colorSpace = sourceTex.colorSpace;
    }
    targetTex.needsUpdate = true;
  }
  static fabricTypes = {
    leather: {
      name: 'Premium Leather',
      hasStitching: true,
      createMaterial: createLeatherMaterial,
      updateUniforms: updateLeatherUniforms
    },
    cloth: {
      name: 'Fabric Cloth',
      hasStitching: true,
      createMaterial: createClothMaterial,
      updateUniforms: updateClothUniforms
    },
    suede: {
      name: 'Suede Material',
      hasStitching: true, // Now supports stitching
      createMaterial: createSuedeMaterial,
      updateUniforms: updateSuedeUniforms
    },
    vinyl: {
      name: 'Synthetic Vinyl',
      hasStitching: true,
      createMaterial: createVinylMaterial,
      updateUniforms: updateVinylUniforms
    },
    mesh: {
      name: 'Breathable Mesh',
      hasStitching: true, // Now supports stitching (reinforcement threads)
      createMaterial: createMeshMaterial,
      updateUniforms: updateMeshUniforms
    },
    carbon: {
      name: 'Carbon Fiber',
      hasStitching: true, // Now supports stitching (binding threads)
      createMaterial: createCarbonFiberMaterial,
      updateUniforms: updateCarbonFiberUniforms
    },
    'miami-vinyl': {
      name: 'Miami Vinyl\'s',
      hasStitching: true,
      createMaterial: createMiamiVinylMaterial,
      updateUniforms: updateMiamiVinylUniforms
    },
    ultraleather: {
      name: 'Ultraleather',
      hasStitching: true,
      createMaterial: createUltraleatherMaterial,
      updateUniforms: updateUltraleatherUniforms
    },
    'brisa-distressed': {
      name: 'Brisa Distressed',
      hasStitching: true,
      createMaterial: createBrisaDistressedMaterial,
      updateUniforms: updateBrisaDistressedUniforms
    },
    'carroll-leather': {
      name: 'Carroll Leather',
      hasStitching: true,
      createMaterial: createCarrollLeatherMaterial,
      updateUniforms: updateCarrollLeatherUniforms
    }
  };

  /**
   * Create a material for a specific fabric type
   * @param {string} fabricType - The fabric type (leather, cloth, etc.)
   * @param {string} fabricColor - Hex color for the fabric
   * @param {string} stitchColor - Hex color for stitching (if applicable)
   * @param {object} textures - Texture objects
   * @param {number} ambientStrength - Ambient lighting strength (0.0 to 1.0)
   * @returns {THREE.Material} The created material
   */
  static createMaterial(fabricType, fabricColor, stitchColor, textures, ambientStrength = 0.5) {
    const fabricConfig = this.fabricTypes[fabricType];
    
    if (!fabricConfig) {
      console.warn(`Unknown fabric type: ${fabricType}, falling back to leather`);
      fabricType = 'leather';
    }

    const finalFabricConfig = this.fabricTypes[fabricType];
    // Create material based on type
    if (finalFabricConfig.hasStitching) {
      return finalFabricConfig.createMaterial(fabricColor, stitchColor, textures, ambientStrength);
    } else {
      return finalFabricConfig.createMaterial(fabricColor, textures, ambientStrength);
    }
  }

  /**
   * Update material uniforms dynamically
   * @param {THREE.Material} material - The material to update
   * @param {string} fabricType - The fabric type
   * @param {string} fabricColor - New fabric color
   * @param {string} stitchColor - New stitch color (if applicable)
   * @param {string} patternId - New pattern ID (if applicable)
   * @param {object} originalTextures - Original textures for default pattern restoration
   * @param {number} ambientStrength - Ambient lighting strength (0.0 to 1.0)
   */
  static async updateMaterial(material, fabricType, fabricColor, stitchColor, patternId = null, originalTextures = null, ambientStrength = null) {
    const fabricConfig = this.fabricTypes[fabricType];
    
    if (!fabricConfig) {
      console.warn(`Unknown fabric type for update: ${fabricType}`);
      return;
    }

    // Update pattern if specified (including handling 'default' pattern)
    if (patternId !== null && material.uniforms && material.uniforms.diamondNormalMap) {
      try {
        let patternTexture = null;
        if (patternId === 'default') {
          // Restore original diamond normal texture
          patternTexture = originalTextures?.diamondNormal || material.uniforms.diamondNormalMap.value;
        } else {
          patternTexture = await patternLoader.createPatternTexture(patternId);
        }

        // Copy sampler settings from existing diamond map if available
        const currentTex = material.uniforms.diamondNormalMap.value;
        if (patternTexture && currentTex) {
          this.copySamplerSettings(patternTexture, currentTex);
        }

        material.uniforms.diamondNormalMap.value = patternTexture;
        material.needsUpdate = true;
        console.log(`✅ Updated pattern to ${patternId} for ${fabricType}`);
      } catch (error) {
        console.warn(`Failed to update pattern ${patternId}:`, error);
      }
    }

    // Update material colors based on type
    if (fabricConfig.hasStitching) {
      fabricConfig.updateUniforms(material, fabricColor, stitchColor, ambientStrength);
    } else {
      fabricConfig.updateUniforms(material, fabricColor, ambientStrength);
    }
  }

  /**
   * Get fabric type configuration
   * @param {string} fabricType - The fabric type
   * @returns {object} Fabric configuration
   */
  static getFabricConfig(fabricType) {
    return this.fabricTypes[fabricType] || this.fabricTypes.leather;
  }

  /**
   * Check if fabric type supports stitching
   * @param {string} fabricType - The fabric type
   * @returns {boolean} Whether stitching is supported
   */
  static hasStitching(fabricType) {
    const config = this.getFabricConfig(fabricType);
    return config.hasStitching;
  }

  /**
   * Get all available fabric types
   * @returns {array} List of fabric type objects
   */
  static getAvailableFabricTypes() {
    return Object.keys(this.fabricTypes).map(id => ({
      id,
      name: this.fabricTypes[id].name,
      hasStitching: this.fabricTypes[id].hasStitching
    }));
  }
}