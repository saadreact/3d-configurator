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

/**
 * Central shader manager for all fabric types
 * Handles creation and updates of different fabric shaders
 */
export class ShaderManager {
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
   * @returns {THREE.Material} The created material
   */
  static createMaterial(fabricType, fabricColor, stitchColor, textures) {
    const fabricConfig = this.fabricTypes[fabricType];
    
    if (!fabricConfig) {
      console.warn(`Unknown fabric type: ${fabricType}, falling back to leather`);
      return this.fabricTypes.leather.createMaterial(fabricColor, stitchColor, textures);
    }

    // Create material based on type
    if (fabricConfig.hasStitching) {
      return fabricConfig.createMaterial(fabricColor, stitchColor, textures);
    } else {
      return fabricConfig.createMaterial(fabricColor, textures);
    }
  }

  /**
   * Update material uniforms dynamically
   * @param {THREE.Material} material - The material to update
   * @param {string} fabricType - The fabric type
   * @param {string} fabricColor - New fabric color
   * @param {string} stitchColor - New stitch color (if applicable)
   */
  static updateMaterial(material, fabricType, fabricColor, stitchColor) {
    const fabricConfig = this.fabricTypes[fabricType];
    
    if (!fabricConfig) {
      console.warn(`Unknown fabric type for update: ${fabricType}`);
      return;
    }

    // Update material based on type
    if (fabricConfig.hasStitching) {
      fabricConfig.updateUniforms(material, fabricColor, stitchColor);
    } else {
      fabricConfig.updateUniforms(material, fabricColor);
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