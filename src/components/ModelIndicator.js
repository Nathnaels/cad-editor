import React from 'react';

const ModeIndicator = ({ mode, selectedObject }) => {
  return (
    <div className={`mode-indicator ${mode}`}>
      <strong>Mode:</strong> {mode.toUpperCase()}
      {selectedObject && (
        <div style={{ marginTop: '5px', fontSize: '0.7em' }}>
          Selected: {selectedObject.type} ({selectedObject.objectType})
        </div>
      )}
    </div>
  );
};

export default ModeIndicator;