import React from 'react';
import { AVAILABLE_MODELS, CUSTOMIZATION_OPTIONS } from '../config/assets';

function CustomizationPanel({ 
  modelId,
  onModelIdChange,
  stitchColor, 
  onStitchColorChange, 
  fabricColor, 
  onFabricColorChange,
  fabricType,
  onFabricTypeChange,
  meshCustomizations,
  onMeshCustomizationChange,
  showIndividualControls = false,
  onToggleIndividualControls,
  onMeshHighlight,
  onMeshUnhighlight
}) {
  // Use centralized options from assets.js
  const stitchPresets = CUSTOMIZATION_OPTIONS.stitching.colors.map(color => ({
    name: color.name,
    value: color.hex
  }));
  
  const fabricPresets = CUSTOMIZATION_OPTIONS.colors.primary.map(color => ({
    name: color.name,
    value: color.hex
  }));
  
  const fabricTypeOptions = [
    // Original fabric types
    { id: 'leather', name: 'Premium Leather', icon: 'L', description: 'Luxury leather with natural texture' },
    { id: 'cloth', name: 'Fabric Cloth', icon: 'F', description: 'Soft woven fabric material' },
    { id: 'suede', name: 'Suede Material', icon: 'S', description: 'Soft brushed suede finish' },
    { id: 'vinyl', name: 'Synthetic Vinyl', icon: 'V', description: 'Durable synthetic material' },
    { id: 'mesh', name: 'Breathable Mesh', icon: 'M', description: 'Ventilated mesh fabric' },
    { id: 'carbon', name: 'Carbon Fiber', icon: 'C', description: 'High-tech carbon fiber weave' },
    // New commercial fabric types
    { id: 'miami-vinyl', name: 'Miami Vinyl\'s', icon: 'MV', description: 'Premium marine-grade vinyl' },
    { id: 'ultraleather', name: 'Ultraleather', icon: 'UL', description: 'High-performance synthetic leather' },
    { id: 'brisa-distressed', name: 'Brisa Distressed', icon: 'BD', description: 'Weathered distressed leather look' },
    { id: 'carroll-leather', name: 'Carroll Leather', icon: 'CL', description: 'Authentic premium leather collections' },
  ];
  
  const meshParts = [
    { name: 'base', displayName: 'Base' },
    { name: 'seat_bottom', displayName: 'Seat Bottom' },
    { name: 'seat_back', displayName: 'Seat Back' },
    { name: 'headset_front', displayName: 'Headrest Front' },
    { name: 'headset_back', displayName: 'Headrest Back' },
    { name: 'left_arm_upper', displayName: 'Left Arm Upper' },
    { name: 'right_arm_upper', displayName: 'Right Arm Upper' },
    { name: 'left_arm_lover', displayName: 'Left Arm Lower' },
    { name: 'right_arm_lower', displayName: 'Right Arm Lower' },
    { name: 'bottom_cover', displayName: 'Bottom Cover' },
  ];

  return (
    <div style={{
      position: 'absolute',
      top: '20px',
      left: '20px',
      background: 'rgba(255, 255, 255, 0.95)',
      padding: '20px',
      borderRadius: '12px',
      boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
      minWidth: '420px',
      maxHeight: '90vh',
      overflowY: 'auto',
      fontFamily: 'Arial, sans-serif',
      backdropFilter: 'blur(10px)'
    }}>
      <h2 style={{ 
        margin: '0 0 20px 0', 
        fontSize: '18px', 
        color: '#333',
        textAlign: 'center',
        borderBottom: '2px solid #eee',
        paddingBottom: '10px'
      }}>
        Seat Customization
      </h2>
      
      {/* MODEL SELECTION */}
      <div style={{ marginBottom: '25px' }}>
        <h3 style={{ 
          margin: '0 0 15px 0', 
          fontSize: '16px', 
          color: '#555',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          Model Selection
        </h3>
        
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '8px' }}>
          {AVAILABLE_MODELS.map(model => (
            <button
              key={model.id}
              onClick={() => onModelIdChange(model.id)}
              style={{
                padding: '12px 8px',
                border: modelId === model.id ? '2px solid #007bff' : '1px solid #ddd',
                borderRadius: '6px',
                background: modelId === model.id ? '#f0f8ff' : '#ffffff',
                cursor: 'pointer',
                textAlign: 'center',
                transition: 'all 0.2s',
                fontWeight: modelId === model.id ? 'bold' : 'normal'
              }}
              title={model.description}
            >
              {model.name}
            </button>
          ))}
        </div>
      </div>
      
      {/* FABRIC TYPE SELECTION */}
      <div style={{ marginBottom: '25px' }}>
        <h3 style={{ 
          margin: '0 0 15px 0', 
          fontSize: '16px', 
          color: '#555',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          Fabric Type
        </h3>
        
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '6px' }}>
          {fabricTypeOptions.map((option) => (
            <button
              key={option.id}
              onClick={() => onFabricTypeChange(option.id)}
              style={{
                padding: '8px',
                border: fabricType === option.id ? '2px solid #007bff' : '1px solid #ddd',
                borderRadius: '6px',
                background: fabricType === option.id ? '#f0f8ff' : '#ffffff',
                cursor: 'pointer',
                textAlign: 'center',
                transition: 'all 0.2s',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '4px',
                minHeight: '70px'
              }}
              title={option.description}
            >
              <span style={{ 
                fontSize: '14px', 
                fontWeight: 'bold',
                backgroundColor: fabricType === option.id ? '#007bff' : '#666',
                color: 'white',
                borderRadius: '50%',
                width: '20px',
                height: '20px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}>{option.icon}</span>
              <div style={{ 
                fontSize: '10px', 
                fontWeight: fabricType === option.id ? 'bold' : 'normal',
                color: '#333',
                lineHeight: '1.2'
              }}>
                {option.name}
              </div>
            </button>
          ))}
        </div>
      </div>
      
      {/* FABRIC COLOR SECTION */}
      <div style={{ marginBottom: '25px' }}>
        <h3 style={{ 
          margin: '0 0 15px 0', 
          fontSize: '16px', 
          color: '#555',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          Fabric Color
        </h3>
        
        {/* Fabric Color Picker */}
        <div style={{ marginBottom: '12px' }}>
          <label style={{ display: 'block', marginBottom: '5px', fontSize: '13px', color: '#666' }}>
            Custom Color:
          </label>
          <input
            type="color"
            value={fabricColor}
            onChange={(e) => onFabricColorChange(e.target.value)}
            style={{
              width: '100%',
              height: '35px',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer'
            }}
          />
        </div>

        {/* Fabric Preset Colors */}
        <div>
          <label style={{ display: 'block', marginBottom: '8px', fontSize: '13px', color: '#666' }}>
            Preset Colors:
          </label>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '6px' }}>
            {fabricPresets.map((preset) => (
              <button
                key={preset.name}
                onClick={() => onFabricColorChange(preset.value)}
                style={{
                  padding: '8px 6px',
                  border: fabricColor === preset.value ? '2px solid #333' : '1px solid #ddd',
                  borderRadius: '4px',
                  background: preset.value,
                  color: ['#8B4513', '#D2B48C'].includes(preset.value) ? '#fff' : 
                         preset.value === '#4A90E2' ? '#fff' : '#000',
                  fontSize: '11px',
                  cursor: 'pointer',
                  fontWeight: fabricColor === preset.value ? 'bold' : 'normal',
                  transition: 'all 0.2s'
                }}
                title={preset.name}
              >
                {preset.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* STITCHING SECTION */}
      <div style={{ marginBottom: '20px' }}>
        <h3 style={{ 
          margin: '0 0 15px 0', 
          fontSize: '16px', 
          color: '#555',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          Stitching Color
        </h3>
        
        {/* Stitch Color Picker */}
        <div style={{ marginBottom: '12px' }}>
          <label style={{ display: 'block', marginBottom: '5px', fontSize: '13px', color: '#666' }}>
            Custom Color:
          </label>
          <input
            type="color"
            value={stitchColor}
            onChange={(e) => onStitchColorChange(e.target.value)}
            style={{
              width: '100%',
              height: '35px',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer'
            }}
          />
        </div>

        {/* Stitch Preset Colors */}
        <div>
          <label style={{ display: 'block', marginBottom: '8px', fontSize: '13px', color: '#666' }}>
            Preset Colors:
          </label>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '6px' }}>
            {stitchPresets.map((preset) => (
              <button
                key={preset.name}
                onClick={() => onStitchColorChange(preset.value)}
                style={{
                  padding: '6px 4px',
                  border: stitchColor === preset.value ? '2px solid #333' : '1px solid #ddd',
                  borderRadius: '4px',
                  background: preset.value,
                  color: ['#ffffff', '#ffd700'].includes(preset.value) ? '#000' : '#fff',
                  fontSize: '10px',
                  cursor: 'pointer',
                  fontWeight: stitchColor === preset.value ? 'bold' : 'normal',
                  transition: 'all 0.2s'
                }}
                title={preset.name}
              >
                {preset.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* INDIVIDUAL CONTROLS TOGGLE */}
      <div style={{ marginBottom: '20px' }}>
        <button
          onClick={onToggleIndividualControls}
          style={{
            width: '100%',
            padding: '10px',
            border: '1px solid #007bff',
            borderRadius: '6px',
            background: showIndividualControls ? '#007bff' : '#ffffff',
            color: showIndividualControls ? '#ffffff' : '#007bff',
            cursor: 'pointer',
            fontSize: '14px',
            fontWeight: 'bold',
            transition: 'all 0.2s'
          }}
        >
          {showIndividualControls ? 'Hide Individual Controls' : 'Show Individual Controls'}
        </button>
      </div>
      
      {/* INDIVIDUAL MESH CONTROLS */}
      {showIndividualControls && (
        <div style={{ marginBottom: '25px' }}>
          <h3 style={{
            margin: '0 0 15px 0',
            fontSize: '16px',
            color: '#555'
          }}>
            Individual Mesh Control
          </h3>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '8px' }}>
            {meshParts.map(part => {
              const customization = meshCustomizations[part.name] || {};
              return (
                <div key={part.name} style={{
                  padding: '10px',
                  border: '1px solid #ddd',
                  borderRadius: '6px',
                  background: '#fafafa'
                }}>
                  <h4 style={{ margin: '0 0 8px 0', fontSize: '12px', color: '#333' }}>
                    {part.displayName}
                  </h4>
                  
                  <div>
                    {/* Fabric Color Only */}
                    <label style={{ fontSize: '10px', color: '#666', marginBottom: '4px', display: 'block' }}>
                      Color:
                    </label>
                    <input
                      type="color"
                      value={customization.fabricColor || fabricColor}
                      onChange={(e) => onMeshCustomizationChange(part.name, {
                        ...customization,
                        fabricColor: e.target.value
                      })}
                      onFocus={() => onMeshHighlight && onMeshHighlight(part.name)}
                      onBlur={() => onMeshUnhighlight && onMeshUnhighlight()}
                      onMouseEnter={() => onMeshHighlight && onMeshHighlight(part.name)}
                      onMouseLeave={() => onMeshUnhighlight && onMeshUnhighlight()}
                      style={{
                        width: '100%',
                        height: '25px',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: 'pointer'
                      }}
                    />
                  </div>
                  
                  {/* Reset Button */}
                  <button
                    onClick={() => onMeshCustomizationChange(part.name, {})}
                    style={{
                      marginTop: '6px',
                      padding: '3px 6px',
                      border: '1px solid #dc3545',
                      borderRadius: '3px',
                      background: '#ffffff',
                      color: '#dc3545',
                      fontSize: '9px',
                      cursor: 'pointer',
                      width: '100%'
                    }}
                  >
                    Reset
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* CURRENT SELECTION DISPLAY */}
      <div style={{ 
        padding: '12px', 
        background: '#f8f9fa', 
        borderRadius: '6px',
        border: '1px solid #e9ecef'
      }}>
        <div style={{ fontSize: '12px', color: '#666', marginBottom: '6px' }}>
          <strong>Current Selection:</strong>
        </div>
        <div style={{ fontSize: '11px', color: '#888', display: 'flex', flexDirection: 'column', gap: '2px' }}>
          <div>Model: {AVAILABLE_MODELS.find(m => m.id === modelId)?.name || `Model ${modelId}`}</div>
          <div>Type: {fabricTypeOptions.find(f => f.id === fabricType)?.name || 'Unknown'}</div>
          <div>Color: {fabricColor}</div>
          <div>Stitch: {stitchColor}</div>
          {showIndividualControls && (
            <div style={{ marginTop: '4px', fontSize: '10px' }}>
              Individual: {Object.keys(meshCustomizations).length} parts customized
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default CustomizationPanel;