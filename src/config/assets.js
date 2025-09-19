// Asset configuration for 3D models and textures
// This file will be automatically updated as you add new models and textures

export const MODELS = {
  'chair1': {
    model: '/assets/models/1/chair1_v03.glb',
    textures: {
      baseColor: '/assets/textures/1/base_color.jpg',
      normal: '/assets/textures/1/Base_Normal.jpg',
      diamondNormal: '/assets/textures/1/Diamond_Normal.jpg',
      metallic: '/assets/textures/1/Metallic.jpg',
      roughness: '/assets/textures/1/Roughness.jpg',
      ao: '/assets/textures/1/AO.jpg',
      stitch: '/assets/textures/1/stich_png.png'
    },
    scale: [1.5, 1.5, 1.5],
    position: [0, -0.5, 0],
    rotation: [0, 0, 0]
  }
};

export const CUSTOMIZATION_OPTIONS = {
  materials: [
    { id: 'leather', name: 'Leather', color: '#8B4513' },
    { id: 'fabric', name: 'Fabric', color: '#4A4A4A' },
    { id: 'synthetic', name: 'Synthetic', color: '#2C2C2C' }
  ],
  
  colors: {
    primary: [
      { id: 'black', name: 'Black', hex: '#000000' },
      { id: 'brown', name: 'Brown', hex: '#8B4513' },
      { id: 'tan', name: 'Tan', hex: '#D2B48C' },
      { id: 'red', name: 'Red', hex: '#DC143C' }
    ],
    secondary: [
      { id: 'gold', name: 'Gold', hex: '#FFD700' },
      { id: 'silver', name: 'Silver', hex: '#C0C0C0' },
      { id: 'bronze', name: 'Bronze', hex: '#CD7F32' }
    ]
  },

  stitching: {
    colors: [
      { id: 'white', name: 'White', hex: '#FFFFFF' },
      { id: 'black', name: 'Black', hex: '#000000' },
      { id: 'red', name: 'Red', hex: '#FF0000' },
      { id: 'blue', name: 'Blue', hex: '#0000FF' }
    ],
    patterns: [
      { id: 'straight', name: 'Straight Stitch' },
      { id: 'cross', name: 'Cross Stitch' },
      { id: 'zigzag', name: 'Zigzag' },
      { id: 'decorative', name: 'Decorative' }
    ]
  }
};