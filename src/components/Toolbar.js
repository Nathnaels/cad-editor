import React from 'react';

const Toolbar = ({ mode, setMode, onAddObject, onExport, onImport, onUndo, onRedo }) => {
  return (
    <div className="toolbar">
      <button 
        className={mode === 'select' ? 'active' : ''}
        onClick={() => setMode('select')}
      >
        🎯 Select
      </button>
      <button 
        className={mode === 'sketch' ? 'active' : ''}
        onClick={() => setMode('sketch')}
      >
        ✏️ Sketch
      </button>
      
      <div className="toolbar-section">
        <span className="section-label">Primitives:</span>
        <button onClick={() => onAddObject('box')}>📦 Box</button>
        <button onClick={() => onAddObject('sphere')}>🔴 Sphere</button>
        <button onClick={() => onAddObject('cylinder')}>🛢️ Cylinder</button>
      </div>

      {mode === 'sketch' && (
        <div className="toolbar-section">
          <span className="section-label">Sketch Tools:</span>
          <button onClick={() => onAddObject('rectangle')}>⬜ Rectangle</button>
          <button onClick={() => onAddObject('extrude')} className="extrude-btn">
            🏗️ Extrude
          </button>
        </div>
      )}
      
      <div className="toolbar-section">
        <button onClick={onUndo} title="Undo (Ctrl+Z)">↶ Undo</button>
        <button onClick={onRedo} title="Redo (Ctrl+Y)">↷ Redo</button>
      </div>
      
      <div className="toolbar-section" style={{ marginLeft: 'auto' }}>
        <button onClick={onExport}>💾 Export</button>
        <button onClick={onImport}>📂 Import</button>
      </div>
    </div>
  );
};

export default Toolbar;