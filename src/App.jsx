import { useState } from 'react'
import Scene3D from './components/3D/Scene3D'
import CustomizationPanel from './components/CustomizationPanel'
import './App.css'

function App() {
  const [modelId, setModelId] = useState('1'); // New state for model selection
  const [stitchColor, setStitchColor] = useState('#ffffff');
  const [fabricColor, setFabricColor] = useState('#8B4513');
  const [fabricType, setFabricType] = useState('leather');
  const [meshCustomizations, setMeshCustomizations] = useState({});
  const [showIndividualControls, setShowIndividualControls] = useState(false);
  const [highlightedMesh, setHighlightedMesh] = useState(null);

  const handleMeshCustomizationChange = (meshName, customization) => {
    setMeshCustomizations(prev => ({
      ...prev,
      [meshName]: customization
    }));
  };

  const handleMeshHighlight = (meshName) => {
    setHighlightedMesh(meshName);
  };

  const handleMeshUnhighlight = () => {
    setHighlightedMesh(null);
  };

  return (
    <div className="App">
      <Scene3D 
        modelId={modelId}
        stitchColor={stitchColor} 
        fabricColor={fabricColor}
        fabricType={fabricType}
        meshCustomizations={meshCustomizations}
        highlightedMesh={highlightedMesh}
      />
      <CustomizationPanel 
        modelId={modelId}
        onModelIdChange={setModelId}
        stitchColor={stitchColor} 
        onStitchColorChange={setStitchColor}
        fabricColor={fabricColor}
        onFabricColorChange={setFabricColor}
        fabricType={fabricType}
        onFabricTypeChange={setFabricType}
        meshCustomizations={meshCustomizations}
        onMeshCustomizationChange={handleMeshCustomizationChange}
        showIndividualControls={showIndividualControls}
        onToggleIndividualControls={() => setShowIndividualControls(!showIndividualControls)}
        onMeshHighlight={handleMeshHighlight}
        onMeshUnhighlight={handleMeshUnhighlight}
      />
    </div>
  )
}

export default App
