#!/usr/bin/env node

// Script to brighten all material shaders by adjusting lighting values
const fs = require('fs');
const path = require('path');

const shaderDir = './src/shaders';
const shaderFiles = [
  'LeatherMaterial.js',
  'ClothMaterial.js', 
  'SuedeMaterial.js',
  'VinylMaterial.js',
  'MeshMaterial.js',
  'CarbonFiberMaterial.js',
  'MiamiVinylMaterial.js',
  'UltraleatherMaterial.js',
  'BrisaDistressedMaterial.js',
  'CarrollLeatherMaterial.js'
];

// Lighting adjustments to make colors brighter
const adjustments = [
  // Increase ambient lighting from 0.3 to 0.5
  { from: /ambient.*\*\s*0\.3/, to: 'ambient = naturalLeather * 0.5' },
  { from: /ambient.*\*\s*0\.25/, to: 'ambient = texturedVinyl * 0.4' },
  { from: /ambient.*\*\s*0\.4/, to: 'ambient = wovenFabric * 0.6' },
  { from: /ambient.*\*\s*0\.5/, to: 'ambient = fuzzySuede * 0.7' },
  
  // Reduce AO darkening effect
  { from: /mix\(0\.4,\s*1\.0,\s*aoIntensity\)/, to: 'mix(0.6, 1.0, aoIntensity)' },
  { from: /mix\(0\.5,\s*1\.0,\s*aoIntensity\)/, to: 'mix(0.7, 1.0, aoIntensity)' },
  { from: /mix\(0\.6,\s*1\.0,\s*aoIntensity\)/, to: 'mix(0.8, 1.0, aoIntensity)' },
  { from: /mix\(0\.3,\s*1\.0,\s*aoIntensity\)/, to: 'mix(0.5, 1.0, aoIntensity)' },
  
  // Increase diffuse multipliers
  { from: /diffuse.*\*\s*0\.8/, to: (match) => match.replace('0.8', '0.9') },
  { from: /diffuse.*\*\s*0\.7/, to: (match) => match.replace('0.7', '0.85') },
  { from: /diffuse.*\*\s*0\.85/, to: (match) => match.replace('0.85', '0.95') },
  { from: /diffuse.*\*\s*0\.9/, to: (match) => match.replace('0.9', '1.0') }
];

shaderFiles.forEach(filename => {
  const filePath = path.join(shaderDir, filename);
  
  if (!fs.existsSync(filePath)) {
    console.log(`Skipping ${filename} - file not found`);
    return;
  }
  
  let content = fs.readFileSync(filePath, 'utf8');
  let modified = false;
  
  adjustments.forEach(adj => {
    const newContent = content.replace(adj.from, adj.to);
    if (newContent !== content) {
      content = newContent;
      modified = true;
    }
  });
  
  if (modified) {
    fs.writeFileSync(filePath, content);
    console.log(`✅ Brightened ${filename}`);
  } else {
    console.log(`⚪ No changes needed for ${filename}`);
  }
});

console.log('Material brightening complete!');