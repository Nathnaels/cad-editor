import React, { useEffect, useRef, forwardRef, useImperativeHandle } from 'react';
import * as THREE from 'three';
import { SketchManager } from '../utils/sketching';
import { EnhancedSelection } from '../utils/selection';
import { HistoryManager } from '../utils/history';

const ThreeScene = forwardRef(({ mode, setMode, selectedObject, setSelectedObject, objects, setObjects }, ref) => {
  const mountRef = useRef(null);
  const sceneRef = useRef(new THREE.Scene());
  const cameraRef = useRef();
  const rendererRef = useRef();
  const mouseRef = useRef(new THREE.Vector2());
  
  const objectsRef = useRef([]);
  const selectedObjectRef = useRef(null);
  const sketchManagerRef = useRef(null);
  const selectionManagerRef = useRef(null);
  const highlightRef = useRef(null);
  const historyManagerRef = useRef(new HistoryManager());

  // Expose methods to parent component
  useImperativeHandle(ref, () => ({
    addPrimitive,
    exportScene,
    importScene,
    transformObject,
    extrudeSelected
  }));

  useImperativeHandle(ref, () => ({
  addPrimitive,
  exportScene,
  importScene,
  transformObject,
  extrudeSelected,
  undo: () => undo(),
  redo: () => redo()
}));

  useEffect(() => {
    const scene = sceneRef.current;
    const mount = mountRef.current;

    // Initialize managers
    sketchManagerRef.current = new SketchManager(scene);

    // Camera
    const camera = new THREE.PerspectiveCamera(75, mount.clientWidth / mount.clientHeight, 0.1, 1000);
    camera.position.set(5, 5, 5);
    camera.lookAt(0, 0, 0);
    cameraRef.current = camera;

    // Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    renderer.setClearColor(0xf0f0f0);
    mount.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // Initialize selection manager after renderer is created
    selectionManagerRef.current = new EnhancedSelection(scene, camera, renderer);

    // Lighting
    const ambientLight = new THREE.AmbientLight(0x404040);
    scene.add(ambientLight);
    
    const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
    directionalLight.position.set(10, 10, 5);
    scene.add(directionalLight);

    // Grid
    const gridHelper = new THREE.GridHelper(20, 20, 0x444444, 0x222222);
    gridHelper.userData = { isSelectable: false, isHelper: true };
    scene.add(gridHelper);

    // Axes
    const axesHelper = new THREE.AxesHelper(5);
    axesHelper.userData = { isSelectable: false, isHelper: true };
    scene.add(axesHelper);

    // Animation loop
    const animate = () => {
      requestAnimationFrame(animate);
      renderer.render(scene, camera);
    };
    animate();

    // Event listeners
    const handleClick = (event) => {
      if (mode === 'sketch') {
        handleSketchClick(event);
      } else {
        handleEnhancedClick(event);
      }
    };

    const handleMouseMove = (event) => {
      if (mode === 'sketch' && sketchManagerRef.current.isDrawing) {
        handleSketchMouseMove(event);
      }
    };

    const handleResize = () => {
      camera.aspect = mount.clientWidth / mount.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(mount.clientWidth, mount.clientHeight);
    };

    mount.addEventListener('click', handleClick);
    mount.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('resize', handleResize);

    // Cleanup
    return () => {
      mount.removeEventListener('click', handleClick);
      mount.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', handleResize);
      mount.removeChild(renderer.domElement);
    };
  }, [mode]);

  // Keyboard event listener
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (!selectedObjectRef.current) return;

      const moveStep = 0.5;
      const rotateStep = 0.2;
      const scaleStep = 0.1;

      switch (event.key) {
        // Movement
        case 'ArrowUp': 
          event.preventDefault();
          transformObject('move', 'y', moveStep); 
          break;
        case 'ArrowDown': 
          event.preventDefault();
          transformObject('move', 'y', -moveStep); 
          break;
        case 'ArrowLeft': 
          event.preventDefault();
          transformObject('move', 'x', -moveStep); 
          break;
        case 'ArrowRight': 
          event.preventDefault();
          transformObject('move', 'x', moveStep); 
          break;
        case 'w': case 'W': 
          transformObject('move', 'z', -moveStep); 
          break;
        case 's': case 'S': 
          transformObject('move', 'z', moveStep); 
          break;
        
        // Rotation
        case 'q': case 'Q': 
          transformObject('rotate', 'x', rotateStep); 
          break;
        case 'e': case 'E': 
          transformObject('rotate', 'x', -rotateStep); 
          break;
        case 'a': case 'A': 
          transformObject('rotate', 'y', rotateStep); 
          break;
        case 'd': case 'D': 
          transformObject('rotate', 'y', -rotateStep); 
          break;
        case 'z': case 'Z': 
          transformObject('rotate', 'z', rotateStep); 
          break;
        case 'c': case 'C': 
          transformObject('rotate', 'z', -rotateStep); 
          break;
        
        // Scale
        case '+': case '=':
          transformObject('scale', 'x', scaleStep);
          transformObject('scale', 'y', scaleStep);
          transformObject('scale', 'z', scaleStep);
          break;
        case '-': case '_':
          transformObject('scale', 'x', -scaleStep);
          transformObject('scale', 'y', -scaleStep);
          transformObject('scale', 'z', -scaleStep);
          break;

        // Cancel sketch with Escape
        case 'Escape':
          if (mode === 'sketch') {
            sketchManagerRef.current.cancelSketch();
          }
          break;
          case 'z': case 'Z': 
  if (event.ctrlKey || event.metaKey) {
    event.preventDefault();
    undo();
  } else {
    transformObject('rotate', 'z', rotateStep);
  }
  break;
case 'y': case 'Y': 
  if (event.ctrlKey || event.metaKey) {
    event.preventDefault();
    redo();
  }
  break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mode]);

  // Enhanced selection handler
  const handleEnhancedClick = (event) => {
    const selection = selectionManagerRef.current.detectSelection(event, mountRef.current);
    
    if (selection) {
      selectEnhanced(selection);
    } else {
      selectEnhanced(null);
    }
  };

 const selectEnhanced = (selection) => {
  // Remove previous highlight
  removeHighlight();

  // Clear previous object selection
  if (selectedObjectRef.current && selectedObjectRef.current.material) {
    selectedObjectRef.current.material.emissive.setHex(
      selectedObjectRef.current.userData.originalEmissive || 0x000000
    );
  }

  if (selection) {
    const { type, object, face, edge } = selection;

    if (type === 'object') {
      // Object selection - highlight entire object
      object.userData.originalEmissive = object.material.emissive.getHex();
      object.material.emissive.setHex(0x00ff00);
      selectedObjectRef.current = object;
      
      setSelectedObject({
        type: 'object',
        objectType: object.userData.type,
        position: { 
          x: object.position.x,
          y: object.position.y, 
          z: object.position.z
        },
        rotation: { 
          x: object.rotation.x,
          y: object.rotation.y, 
          z: object.rotation.z
        },
        scale: { 
          x: object.scale.x,
          y: object.scale.y, 
          z: object.scale.z
        },
        uuid: object.uuid
      });
    }
    else if (type === 'face' && face) {
      // Face selection - create face highlight
      const faceHighlight = selectionManagerRef.current.createFaceHighlight(face, object);
      if (faceHighlight) {
        sceneRef.current.add(faceHighlight);
        highlightRef.current = faceHighlight;
      }
      
      const area = selectionManagerRef.current.calculateFaceArea(face, object);
      const normal = selectionManagerRef.current.getFaceNormal(face);
      
      // STILL SET THE OBJECT REF FOR TRANSFORMATIONS
      selectedObjectRef.current = object;
      
      setSelectedObject({
        type: 'face',
        objectType: object.userData.type,
        area: area,
        normal: { x: normal.x, y: normal.y, z: normal.z },
        faceIndex: face.faceIndex,
        // Include object properties for transformations
        position: { 
          x: object.position.x,
          y: object.position.y, 
          z: object.position.z
        },
        rotation: { 
          x: object.rotation.x,
          y: object.rotation.y, 
          z: object.rotation.z
        },
        scale: { 
          x: object.scale.x,
          y: object.scale.y, 
          z: object.scale.z
        }
      });
    }
    else if (type === 'edge' && edge) {
      // Edge selection - create edge highlight
      const edgeHighlight = selectionManagerRef.current.createEdgeHighlight(edge);
      if (edgeHighlight) {
        sceneRef.current.add(edgeHighlight);
        highlightRef.current = edgeHighlight;
      }
      
      const length = selectionManagerRef.current.calculateEdgeLength(edge);
      
      // STILL SET THE OBJECT REF FOR TRANSFORMATIONS
      selectedObjectRef.current = object;
      
      setSelectedObject({
        type: 'edge',
        objectType: object.userData.type,
        length: length,
        start: { x: edge.start.x, y: edge.start.y, z: edge.start.z },
        end: { x: edge.end.x, y: edge.end.y, z: edge.end.z },
        // Include object properties for transformations
        position: { 
          x: object.position.x,
          y: object.position.y, 
          z: object.position.z
        },
        rotation: { 
          x: object.rotation.x,
          y: object.rotation.y, 
          z: object.rotation.z
        },
        scale: { 
          x: object.scale.x,
          y: object.scale.y, 
          z: object.scale.z
        }
      });
    }
  } else {
    // No selection
    selectedObjectRef.current = null;
    setSelectedObject(null);
  }
};

  const removeHighlight = () => {
    if (highlightRef.current) {
      sceneRef.current.remove(highlightRef.current);
      
      // Dispose of geometry and material
      if (highlightRef.current.geometry) {
        highlightRef.current.geometry.dispose();
      }
      if (highlightRef.current.material) {
        highlightRef.current.material.dispose();
      }
      
      highlightRef.current = null;
    }
  };

  // Sketching handlers
  const handleSketchClick = (event) => {
    const mount = mountRef.current;
    const camera = cameraRef.current;

    const rect = mount.getBoundingClientRect();
    mouseRef.current.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    mouseRef.current.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

    const intersectionPoint = sketchManagerRef.current.getIntersectionPoint(mouseRef.current, camera);
    
    if (intersectionPoint) {
      if (!sketchManagerRef.current.isDrawing) {
        // Start new rectangle
        sketchManagerRef.current.startRectangle(intersectionPoint);
      } else {
        // Finish rectangle
        const sketch = sketchManagerRef.current.finishRectangle();
        if (sketch) {
          console.log('Sketch completed:', sketch);
          
          // Create a visual representation of the sketch
          const geometry = new THREE.BufferGeometry();
          const vertices = sketchManagerRef.current.createRectangleVertices(sketch.points[0], sketch.points[1]);
          geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
          
          const material = new THREE.LineBasicMaterial({ 
            color: 0x00ff00,
            linewidth: 2 
          });
          
          const sketchMesh = new THREE.Line(geometry, material);
          sketchMesh.userData = { 
            type: 'sketch', 
            isSelectable: true,
            sketchData: sketch 
          };
          
          sceneRef.current.add(sketchMesh);
          objectsRef.current.push(sketchMesh);
          setObjects([...objectsRef.current]);
        }
      }
    }
  };

  const handleSketchMouseMove = (event) => {
    const mount = mountRef.current;
    const camera = cameraRef.current;

    const rect = mount.getBoundingClientRect();
    mouseRef.current.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    mouseRef.current.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

    const intersectionPoint = sketchManagerRef.current.getIntersectionPoint(mouseRef.current, camera);
    
    if (intersectionPoint && sketchManagerRef.current.isDrawing) {
      sketchManagerRef.current.updateRectangle(intersectionPoint);
    }
  };

  const transformObject = (transformType, axis, value) => {
  if (!selectedObjectRef.current) return;

  console.log(`Transforming ${transformType} on ${axis} by ${value}`);

  switch (transformType) {
    case 'move':
      selectedObjectRef.current.position[axis] += value;
      break;
    case 'rotate':
      selectedObjectRef.current.rotation[axis] += value;
      break;
    case 'scale':
      selectedObjectRef.current.scale[axis] += value;
      break;
  }

  // Update properties panel for ALL selection types
  if (setSelectedObject) {
    setSelectedObject(prev => ({
      ...prev,
      position: { 
        x: selectedObjectRef.current.position.x,
        y: selectedObjectRef.current.position.y, 
        z: selectedObjectRef.current.position.z
      },
      rotation: { 
        x: selectedObjectRef.current.rotation.x,
        y: selectedObjectRef.current.rotation.y, 
        z: selectedObjectRef.current.rotation.z
      },
      scale: { 
        x: selectedObjectRef.current.scale.x,
        y: selectedObjectRef.current.scale.y, 
        z: selectedObjectRef.current.scale.z
      }
    }));
  }

  saveState();
};

  const addPrimitive = (type) => {
    const scene = sceneRef.current;

    if (type === 'rectangle' && mode === 'sketch') {
      console.log('Click on grid to start drawing rectangle');
      return;
    }

    if (type === 'extrude') {
      extrudeSelected();
      return;
    }

    let geometry, material, mesh;

    switch (type) {
      case 'box':
        geometry = new THREE.BoxGeometry(1, 1, 1);
        material = new THREE.MeshPhongMaterial({ 
          color: 0x3498db,
          transparent: true,
          opacity: 0.8
        });
        mesh = new THREE.Mesh(geometry, material);
        mesh.userData = { type: 'box', isSelectable: true };
        break;
      
      case 'sphere':
        geometry = new THREE.SphereGeometry(0.5, 32, 32);
        material = new THREE.MeshPhongMaterial({ 
          color: 0xe74c3c,
          transparent: true,
          opacity: 0.8
        });
        mesh = new THREE.Mesh(geometry, material);
        mesh.userData = { type: 'sphere', isSelectable: true };
        break;
      
      case 'cylinder':
        geometry = new THREE.CylinderGeometry(0.5, 0.5, 1, 32);
        material = new THREE.MeshPhongMaterial({ 
          color: 0x9b59b6,
          transparent: true,
          opacity: 0.8
        });
        mesh = new THREE.Mesh(geometry, material);
        mesh.userData = { type: 'cylinder', isSelectable: true };
        break;
      
      default:
        return;
    }

    mesh.position.set(
      (Math.random() - 0.5) * 4,
      (Math.random() - 0.5) * 4,
      (Math.random() - 0.5) * 4
    );

    scene.add(mesh);
    objectsRef.current.push(mesh);
    
    setObjects([...objectsRef.current]);

    saveState();
  };

  const extrudeSelected = () => {
    if (!selectedObjectRef.current || selectedObjectRef.current.userData.type !== 'sketch') {
      console.log('Please select a sketch to extrude');
      return;
    }

    const sketch = selectedObjectRef.current.userData.sketchData;
    if (!sketch) {
      console.log('No sketch data found for extrusion');
      return;
    }

    const extrudedMesh = sketchManagerRef.current.createExtrudedMesh(sketch, 2);
    if (extrudedMesh) {
      const scene = sceneRef.current;
      scene.add(extrudedMesh);
      objectsRef.current.push(extrudedMesh);
      setObjects([...objectsRef.current]);
      
      // Select the new extruded object
      selectEnhanced({
        type: 'object',
        object: extrudedMesh,
        face: null,
        edge: null
      });
      console.log('Extrusion created successfully');
    }


    saveState();
  };

  const exportScene = () => {
    const sceneData = objectsRef.current.map(obj => ({
      uuid: obj.uuid,
      type: obj.userData.type,
      position: obj.position.toArray(),
      rotation: [obj.rotation.x, obj.rotation.y, obj.rotation.z],
      scale: obj.scale.toArray(),
      color: obj.material.color.getHex(),
      sketchData: obj.userData.sketchData || null
    }));

    const dataStr = JSON.stringify(sceneData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    
    const link = document.createElement('a');
    link.href = URL.createObjectURL(dataBlob);
    link.download = 'scene.json';
    link.click();
  };

  const importScene = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    
    input.onchange = (e) => {
      const file = e.target.files[0];
      const reader = new FileReader();
      
      reader.onload = (event) => {
        try {
          const sceneData = JSON.parse(event.target.result);
          loadScene(sceneData);
        } catch (error) {
          console.error('Error parsing JSON:', error);
        }
      };
      
      reader.readAsText(file);
    };
    
    input.click();
  };

  const loadScene = (sceneData) => {
    const scene = sceneRef.current;
    
    // Clear existing objects
    objectsRef.current.forEach(obj => scene.remove(obj));
    objectsRef.current = [];
    selectEnhanced(null);

    // Load new objects
    sceneData.forEach(objData => {
      let geometry, material, mesh;

      switch (objData.type) {
        case 'box':
          geometry = new THREE.BoxGeometry(1, 1, 1);
          break;
        case 'sphere':
          geometry = new THREE.SphereGeometry(0.5, 32, 32);
          break;
        case 'cylinder':
          geometry = new THREE.CylinderGeometry(0.5, 0.5, 1, 32);
          break;
        case 'sketch':
          // Recreate sketch visualization
          if (objData.sketchData) {
            const sketchGeometry = new THREE.BufferGeometry();
            const vertices = sketchManagerRef.current.createRectangleVertices(
              new THREE.Vector3().fromArray(objData.sketchData.points[0]),
              new THREE.Vector3().fromArray(objData.sketchData.points[1])
            );
            sketchGeometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
            
            material = new THREE.LineBasicMaterial({ 
              color: 0x00ff00,
              linewidth: 2 
            });
            
            mesh = new THREE.Line(sketchGeometry, material);
            mesh.userData = { 
              type: 'sketch', 
              isSelectable: true,
              sketchData: objData.sketchData 
            };
            
            scene.add(mesh);
            objectsRef.current.push(mesh);
          }
          return;
        case 'extruded':
          // For extruded objects, recreate from sketch data
          if (objData.sketchData) {
            mesh = sketchManagerRef.current.createExtrudedMesh(objData.sketchData, 2);
            if (mesh) {
              mesh.position.fromArray(objData.position);
              if (objData.rotation && Array.isArray(objData.rotation)) {
                mesh.rotation.set(objData.rotation[0], objData.rotation[1], objData.rotation[2]);
              }
              mesh.scale.fromArray(objData.scale);
              scene.add(mesh);
              objectsRef.current.push(mesh);
            }
          }
          return;
        default:
          return;
      }

      if (!mesh && geometry) {
        material = new THREE.MeshPhongMaterial({ 
          color: objData.color || 0x3498db,
          transparent: true,
          opacity: 0.8
        });

        mesh = new THREE.Mesh(geometry, material);
        mesh.position.fromArray(objData.position);
        
        if (objData.rotation && Array.isArray(objData.rotation)) {
          mesh.rotation.set(objData.rotation[0], objData.rotation[1], objData.rotation[2]);
        }
        
        mesh.scale.fromArray(objData.scale);
        mesh.userData = { 
          type: objData.type, 
          isSelectable: true,
          sketchData: objData.sketchData || null
        };

        scene.add(mesh);
        objectsRef.current.push(mesh);
      }
    });

    setObjects([...objectsRef.current]);
    setSelectedObject(null);
  };


  const saveState = () => {
  const sceneData = objectsRef.current.map(obj => ({
    uuid: obj.uuid,
    type: obj.userData.type,
    position: obj.position.toArray(),
    rotation: [obj.rotation.x, obj.rotation.y, obj.rotation.z],
    scale: obj.scale.toArray(),
    color: obj.material.color.getHex(),
    sketchData: obj.userData.sketchData || null
  }));
  
  historyManagerRef.current.pushState(sceneData);
};

// Undo/Redo functions
const undo = () => {
  const previousState = historyManagerRef.current.undo();
  if (previousState) {
    loadScene(previousState);
    console.log('Undo performed');
  }
};

const redo = () => {
  const nextState = historyManagerRef.current.redo();
  if (nextState) {
    loadScene(nextState);
    console.log('Redo performed');
  }
};


<div className="selection-hint">
  {mode === 'select' && 'Click to select objects, faces, or edges'}
  {mode === 'sketch' && 'Click on grid to draw rectangle • ESC to cancel'}
</div>

  return <div ref={mountRef} className="three-container" />;
});

export default ThreeScene;