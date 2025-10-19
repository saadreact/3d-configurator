import React, { useState } from 'react';
import { COLOR_PALETTE, COLOR_CATEGORIES } from '../config/colorPalette';

const ColorPalettePicker = ({ 
  currentColor, 
  onColorChange, 
  isOpen, 
  onToggle,
  title = "Select Color" 
}) => {
  const [activeCategory, setActiveCategory] = useState('all');

  // Get colors to display based on active category
  const getDisplayColors = () => {
    if (activeCategory === 'all') {
      return Object.values(COLOR_PALETTE).flat();
    }
    return COLOR_PALETTE[activeCategory] || [];
  };

  const displayColors = getDisplayColors();

  // Get text color based on background
  const getTextColor = (hexColor) => {
    const r = parseInt(hexColor.slice(1, 3), 16);
    const g = parseInt(hexColor.slice(3, 5), 16);
    const b = parseInt(hexColor.slice(5, 7), 16);
    const brightness = (r * 299 + g * 587 + b * 114) / 1000;
    return brightness > 128 ? '#000000' : '#FFFFFF';
  };

  if (!isOpen) {
    return (
      <div style={{ position: 'relative' }}>
        <button
          onClick={onToggle}
          style={{
            width: '100%',
            height: '35px',
            backgroundColor: currentColor,
            border: '2px solid #ddd',
            borderRadius: '6px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: getTextColor(currentColor),
            fontSize: '12px',
            fontWeight: 'bold',
            transition: 'all 0.2s'
          }}
        >
          🎨
        </button>
      </div>
    );
  }

  return (
    <div style={{ position: 'relative' }}>
      {/* Color Button */}
      <button
        onClick={onToggle}
        style={{
          width: '100%',
          height: '35px',
          backgroundColor: currentColor,
          border: '2px solid #007bff',
          borderRadius: '6px',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: getTextColor(currentColor),
          fontSize: '12px',
          fontWeight: 'bold'
        }}
      >
        🎨
      </button>

      {/* Color Palette Dropdown */}
      <div style={{
        position: 'absolute',
        top: '40px',
        left: '0',
        width: '320px',
        maxHeight: '400px',
        backgroundColor: '#ffffff',
        border: '2px solid #007bff',
        borderRadius: '8px',
        boxShadow: '0 8px 24px rgba(0,0,0,0.15)',
        zIndex: 1000,
        padding: '12px',
        overflowY: 'auto'
      }}>
        {/* Title */}
        <div style={{
          fontSize: '14px',
          fontWeight: 'bold',
          color: '#333',
          marginBottom: '10px',
          textAlign: 'center',
          borderBottom: '1px solid #eee',
          paddingBottom: '8px'
        }}>
          {title}
        </div>

        {/* Category Tabs */}
        <div style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '4px',
          marginBottom: '12px'
        }}>
          <button
            onClick={() => setActiveCategory('all')}
            style={{
              padding: '4px 8px',
              fontSize: '10px',
              border: '1px solid #ddd',
              borderRadius: '4px',
              backgroundColor: activeCategory === 'all' ? '#007bff' : '#ffffff',
              color: activeCategory === 'all' ? '#ffffff' : '#333',
              cursor: 'pointer',
              fontWeight: activeCategory === 'all' ? 'bold' : 'normal'
            }}
          >
            All
          </button>
          {COLOR_CATEGORIES.map(category => (
            <button
              key={category}
              onClick={() => setActiveCategory(category)}
              style={{
                padding: '4px 8px',
                fontSize: '10px',
                border: '1px solid #ddd',
                borderRadius: '4px',
                backgroundColor: activeCategory === category ? '#007bff' : '#ffffff',
                color: activeCategory === category ? '#ffffff' : '#333',
                cursor: 'pointer',
                fontWeight: activeCategory === category ? 'bold' : 'normal',
                textTransform: 'capitalize'
              }}
            >
              {category}
            </button>
          ))}
        </div>

        {/* Color Grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(6, 1fr)',
          gap: '6px',
          maxHeight: '250px',
          overflowY: 'auto'
        }}>
          {displayColors.map((color, index) => (
            <button
              key={`${color.name}-${index}`}
              onClick={() => {
                onColorChange(color.hex);
                onToggle();
              }}
              style={{
                width: '40px',
                height: '40px',
                backgroundColor: color.hex,
                border: currentColor === color.hex ? '3px solid #007bff' : '2px solid #ddd',
                borderRadius: '6px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'all 0.2s',
                position: 'relative'
              }}
              title={color.name}
              onMouseEnter={(e) => {
                e.target.style.transform = 'scale(1.1)';
                e.target.style.zIndex = '10';
              }}
              onMouseLeave={(e) => {
                e.target.style.transform = 'scale(1)';
                e.target.style.zIndex = '1';
              }}
            >
              {currentColor === color.hex && (
                <span style={{
                  color: getTextColor(color.hex),
                  fontSize: '16px',
                  fontWeight: 'bold'
                }}>
                  ✓
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Close Button */}
        <div style={{
          marginTop: '10px',
          textAlign: 'center',
          borderTop: '1px solid #eee',
          paddingTop: '8px'
        }}>
          <button
            onClick={onToggle}
            style={{
              padding: '6px 16px',
              fontSize: '12px',
              border: '1px solid #ddd',
              borderRadius: '4px',
              backgroundColor: '#f8f9fa',
              color: '#666',
              cursor: 'pointer'
            }}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default ColorPalettePicker;