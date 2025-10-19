# 3D Configurator System Overview

## 🏗️ Architecture

### Core Components:
- **`config/assets.js`** - Centralized configuration for models, textures, and UI options
- **`shaders/`** - Individual shader files for each fabric type + ShaderManager
- **`components/3D/Model3D.jsx`** - Main 3D model component with dynamic loading
- **`components/CustomizationPanel.jsx`** - UI controls using centralized options

## 🎨 Shader System

### Available Shaders:
- **LeatherMaterial.js** - Premium leather with grain and stitching
- **ClothMaterial.js** - Woven fabric texture (FIXED!)
- **SuedeMaterial.js** - Soft matte finish
- **VinylMaterial.js** - Glossy synthetic material
- **MeshMaterial.js** - Breathable mesh pattern
- **CarbonFiberMaterial.js** - High-tech carbon fiber weave
- **ShaderManager.js** - Central management system

### Shader Features:
- ✅ Individual material properties per fabric type
- ✅ Dynamic color updates
- ✅ Stitching support where applicable
- ✅ Procedural textures for realistic appearance
- ✅ Proper lighting calculations per material

## 📁 Asset Structure

```
public/assets/
├── models/
│   ├── 1/chair1_v03.glb
│   └── 2/chair1_v03.glb
└── textures/
    ├── 1/
    │   ├── base_color.jpg
    │   ├── AO.jpg
    │   ├── stich_png.png
    │   └── ...
    └── 2/
        ├── base_color.jpg
        ├── AO.jpg
        ├── stich_png.png
        └── ...
```

## 🔧 Dynamic Loading

### Model Selection:
```javascript
// Automatically loads correct model and textures
const modelConfig = getModelConfig(modelId); // '1' or '2'
```

### Shader Assignment:
```javascript
// Each fabric type gets its dedicated shader
child.material = ShaderManager.createMaterial(fabricType, fabricColor, stitchColor, textures);
```

## 🚀 Adding New Models

1. **Add Assets**: Create `/assets/models/3/` and `/assets/textures/3/`
2. **Update Config**: Add to `AVAILABLE_MODELS` in `assets.js`
3. **Ready!** - The system automatically handles the rest

## 🎨 Adding New Fabric Types

1. **Create Shader**: Add new shader file in `/shaders/`
2. **Update Manager**: Add to `ShaderManager.fabricTypes`
3. **Update UI**: Add to `fabricTypeOptions` in CustomizationPanel
4. **Ready!** - New fabric type is fully integrated

## 🔥 Key Improvements

- ✅ **Fixed Cloth Selection Issue** - Dedicated shader per fabric type
- ✅ **Generic Asset Loader** - Automatic model/texture loading
- ✅ **Centralized Configuration** - Single source of truth
- ✅ **Modular Shader System** - Easy to maintain and extend
- ✅ **Dynamic Model Selection** - Support for multiple chair variants
- ✅ **Clean Architecture** - Separation of concerns

## 🚦 Usage

```jsx
// Select model and fabric type
<Model3D 
  modelId="1"          // or "2" 
  fabricType="cloth"   // Now works perfectly!
  fabricColor="#8B4513"
  stitchColor="#ffffff"
/>
```

The system is now fully scalable and maintainable!