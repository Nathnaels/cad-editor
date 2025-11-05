import React from 'react';

const PropertiesPanel = ({ selectedObject }) => {
  if (!selectedObject) {
    return (
      <div className="properties-panel">
        <h3>Properties</h3>
        <p>Select an object, face, or edge to view properties</p>
        <div className="selection-help">
          <h4>Selection Guide:</h4>
          <p><strong>Click:</strong> Select object</p>
          <p><strong>Click near face center:</strong> Select face</p>
          <p><strong>Click near edge:</strong> Select edge</p>
        </div>
        <div className="keyboard-help">
          <h4>Keyboard Controls:</h4>
          <p><strong>Move:</strong> Arrow Keys, W/S</p>
          <p><strong>Rotate:</strong> Q/E, A/D, Z/C</p>
          <p><strong>Scale:</strong> +/-</p>
        </div>
      </div>
    );
  }

  const renderObjectProperties = () => (
    <>
    <div className="property-group">
  <h4>Dimensions</h4>
  <div className="property">
    <label>Bounds:</label>
    <span>
      {calculateObjectDimensions(selectedObject).width.toFixed(2)} × 
      {calculateObjectDimensions(selectedObject).height.toFixed(2)} × 
      {calculateObjectDimensions(selectedObject).depth.toFixed(2)}
    </span>
  </div>
</div>
      <div className="property-group">
        <h4>Object Properties</h4>
        <div className="property">
          <label>Type:</label>
          <span>{selectedObject.objectType}</span>
        </div>
      </div>

      <div className="property-group">
        <h4>Position</h4>
        <div className="property">
          <label>X:</label>
          <span>{selectedObject.position.x.toFixed(2)}</span>
        </div>
        <div className="property">
          <label>Y:</label>
          <span>{selectedObject.position.y.toFixed(2)}</span>
        </div>
        <div className="property">
          <label>Z:</label>
          <span>{selectedObject.position.z.toFixed(2)}</span>
        </div>
      </div>

      <div className="property-group">
        <h4>Rotation</h4>
        <div className="property">
          <label>X:</label>
          <span>{selectedObject.rotation.x.toFixed(2)}</span>
        </div>
        <div className="property">
          <label>Y:</label>
          <span>{selectedObject.rotation.y.toFixed(2)}</span>
        </div>
        <div className="property">
          <label>Z:</label>
          <span>{selectedObject.rotation.z.toFixed(2)}</span>
        </div>
      </div>

      <div className="property-group">
        <h4>Scale</h4>
        <div className="property">
          <label>X:</label>
          <span>{selectedObject.scale.x.toFixed(2)}</span>
        </div>
        <div className="property">
          <label>Y:</label>
          <span>{selectedObject.scale.y.toFixed(2)}</span>
        </div>
        <div className="property">
          <label>Z:</label>
          <span>{selectedObject.scale.z.toFixed(2)}</span>
        </div>
      </div>
    </>
  );

  const renderFaceProperties = () => (
    <>
      <div className="property-group">
        <h4>Face Properties</h4>
        <div className="property">
          <label>Object Type:</label>
          <span>{selectedObject.objectType}</span>
        </div>
        <div className="property">
          <label>Face Index:</label>
          <span>{selectedObject.faceIndex}</span>
        </div>
      </div>

      <div className="property-group">
        <h4>Geometry</h4>
        <div className="property">
          <label>Area:</label>
          <span>{selectedObject.area.toFixed(4)} units²</span>
        </div>
        <div className="property">
          <label>Normal:</label>
          <span>
            ({selectedObject.normal.x.toFixed(2)}, 
            {selectedObject.normal.y.toFixed(2)}, 
            {selectedObject.normal.z.toFixed(2)})
          </span>
        </div>
      </div>
    </>
  );

const calculateObjectDimensions = (obj) => {
  if (!obj || !obj.scale) return { width: 0, height: 0, depth: 0 };
  
  // Basic dimensions based on scale (adjust per primitive type)
  const baseSize = obj.objectType === 'sphere' ? 1 : 1; // Sphere has radius 0.5
  return {
    width: obj.scale.x * baseSize,
    height: obj.scale.y * baseSize,
    depth: obj.scale.z * baseSize
  };
};

  const renderEdgeProperties = () => (
    <>
      <div className="property-group">
        <h4>Edge Properties</h4>
        <div className="property">
          <label>Object Type:</label>
          <span>{selectedObject.objectType}</span>
        </div>
      </div>

      <div className="property-group">
        <h4>Geometry</h4>
        <div className="property">
          <label>Length:</label>
          <span>{selectedObject.length.toFixed(4)} units</span>
        </div>
        <div className="property">
          <label>Start Point:</label>
          <span>
            ({selectedObject.start.x.toFixed(2)}, 
            {selectedObject.start.y.toFixed(2)}, 
            {selectedObject.start.z.toFixed(2)})
          </span>
        </div>
        <div className="property">
          <label>End Point:</label>
          <span>
            ({selectedObject.end.x.toFixed(2)}, 
            {selectedObject.end.y.toFixed(2)}, 
            {selectedObject.end.z.toFixed(2)})
          </span>
        </div>
      </div>
    </>
  );

  return (
    <div className="properties-panel">
      <h3>Properties</h3>
      
      {selectedObject.type === 'object' && renderObjectProperties()}
      {selectedObject.type === 'face' && renderFaceProperties()}
      {selectedObject.type === 'edge' && renderEdgeProperties()}

      <div className="selection-type">
        <div className={`selection-badge ${selectedObject.type}`}>
          {selectedObject.type.toUpperCase()} SELECTED
        </div>
      </div>

      <div className="keyboard-help">
        <h4>Keyboard Controls:</h4>
        <p><strong>Move:</strong> Arrow Keys, W/S</p>
        <p><strong>Rotate:</strong> Q/E, A/D, Z/C</p>
        <p><strong>Scale:</strong> +/-</p>
      </div>
    </div>
  );
};

export default PropertiesPanel;