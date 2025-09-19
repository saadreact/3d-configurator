# 3D Assets Structure

## Folder Structure

```
public/assets/
├── models/          # Place your 3D model files here
│   ├── *.gltf      # GLTF models (recommended)
│   ├── *.glb       # GLB models (binary GLTF)
│   └── *.fbx       # FBX models (if needed)
└── textures/        # Place your texture files here
    ├── *.jpg       # Base color/diffuse textures
    ├── *.png       # Textures with transparency
    ├── *.hdr       # HDR environment maps
    └── *.exr       # EXR environment maps
```

## How to Add Your Models and Textures

### Step 1: Place Your Files
1. **Models**: Copy your 3D model files to `public/assets/models/`
2. **Textures**: Copy your texture files to `public/assets/textures/`

### Step 2: Update Configuration
After adding your assets, update the `src/config/assets.js` file with your model information:

```javascript
export const MODELS = {
  'your-product-name': {
    model: '/assets/models/your-model.gltf',
    textures: {
      base: '/assets/textures/your-texture-base.jpg',
      normal: '/assets/textures/your-texture-normal.jpg',
      roughness: '/assets/textures/your-texture-roughness.jpg',
      metallic: '/assets/textures/your-texture-metallic.jpg',
    }
  }
};
```

## Recommended File Formats

### 3D Models
- **GLTF/GLB**: Preferred format for web (best performance)
- **FBX**: Supported but may need conversion

### Textures
- **JPG**: For diffuse/base color textures (smaller file size)
- **PNG**: For textures with alpha channel (transparency)
- **HDR/EXR**: For environment lighting

## File Naming Convention

Use descriptive names with dashes:
- `product-name-model.gltf`
- `product-name-diffuse.jpg`
- `product-name-normal.jpg`
- `product-name-roughness.jpg`
- `product-name-metallic.jpg`

## Current Status

📁 **Assets Folder**: Ready for your files
📝 **Configuration**: Template ready in `src/config/assets.js`
🎯 **Next Step**: Add your first model and textures, then update the configuration file

---

The system is designed to be scalable - simply add more models and textures to their respective folders and update the configuration file. The components will automatically load and use your assets.