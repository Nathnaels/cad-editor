import React, { useState, useRef } from 'react';
import ThreeScene from './components/ThreeScene';
import Toolbar from './components/Toolbar';
import PropertiesPanel from './components/PropertiesPanel';
import './App.css';

function App() {
  const [mode, setMode] = useState('select');
  const [selectedObject, setSelectedObject] = useState(null);
  const [objects, setObjects] = useState([]);
  const sceneRef = useRef();

  return (
    <div className="app">
      <Toolbar 
        mode={mode} 
        setMode={setMode}
        onAddObject={(type) => sceneRef.current?.addPrimitive(type)}
        onExport={() => sceneRef.current?.exportScene()}
        onImport={() => sceneRef.current?.importScene()}
        onUndo={() => sceneRef.current?.undo()}
        onRedo={() => sceneRef.current?.redo()}
      />
      <div className="main-content">
        <ThreeScene 
          ref={sceneRef}
          mode={mode}
          selectedObject={selectedObject}
          setSelectedObject={setSelectedObject}
          objects={objects}
          setObjects={setObjects}
        />
        <PropertiesPanel selectedObject={selectedObject} />
      </div>
    </div>
  );
}

export default App;