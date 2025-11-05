import * as THREE from 'three';

export class EnhancedSelection {
  constructor(scene, camera, renderer) {
    this.scene = scene;
    this.camera = camera;
    this.renderer = renderer;
    this.raycaster = new THREE.Raycaster();
    this.mouse = new THREE.Vector2();
    this.selected = {
      object: null,
      face: null,
      edge: null,
      type: null // 'object', 'face', 'edge'
    };
  }

  // Detect what was clicked: object, face, or edge
  detectSelection(event, domElement) {
    const rect = domElement.getBoundingClientRect();
    this.mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    this.mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

    this.raycaster.setFromCamera(this.mouse, this.camera);
    
    // First, check for edge selection
    const edgeSelection = this.detectEdgeSelection();
    if (edgeSelection) {
      return edgeSelection;
    }

    // Then check for face selection
    const faceSelection = this.detectFaceSelection();
    if (faceSelection) {
      return faceSelection;
    }

    // Finally, check for object selection
    const objectSelection = this.detectObjectSelection();
    return objectSelection;
  }

  detectObjectSelection() {
    const intersects = this.raycaster.intersectObjects(this.scene.children, true);
    
    const validIntersects = intersects.filter(intersect => {
      const object = intersect.object;
      return object.userData && 
             object.userData.isSelectable && 
             object.material && 
             !object.userData.isHelper &&
             !object.userData.isPreview;
    });

    if (validIntersects.length > 0) {
      return {
        type: 'object',
        object: validIntersects[0].object,
        face: null,
        edge: null,
        point: validIntersects[0].point
      };
    }

    return null;
  }

  detectFaceSelection() {
    const intersects = this.raycaster.intersectObjects(this.scene.children, true);
    
    for (const intersect of intersects) {
      const object = intersect.object;
      
      if (object.userData && object.userData.isSelectable && object.geometry) {
        // For simple face detection, we'll use the face index from raycasting
        if (intersect.faceIndex !== undefined) {
          return {
            type: 'face',
            object: object,
            face: intersect.face,
            faceIndex: intersect.faceIndex,
            point: intersect.point
          };
        }
      }
    }
    
    return null;
  }

  detectEdgeSelection() {
    const intersects = this.raycaster.intersectObjects(this.scene.children, true);
    const edgeThreshold = 0.1; // Distance threshold for edge selection

    for (const intersect of intersects) {
      const object = intersect.object;
      
      if (object.userData && object.userData.isSelectable && object.geometry) {
        const geometry = object.geometry;
        const positionAttribute = geometry.getAttribute('position');
        
        if (!positionAttribute) continue;

        // Get the closest edges to the intersection point
        const closestEdge = this.findClosestEdge(intersect.point, object, edgeThreshold);
        
        if (closestEdge) {
          return {
            type: 'edge',
            object: object,
            edge: closestEdge,
            point: intersect.point
          };
        }
      }
    }
    
    return null;
  }

  findClosestEdge(point, object, threshold) {
    const geometry = object.geometry;
    const positionAttribute = geometry.getAttribute('position');
    const indexAttribute = geometry.getIndex();
    
    if (!indexAttribute) return null;

    const worldPoint = point.clone();
    const objectInverseMatrix = new THREE.Matrix4().copy(object.matrixWorld).invert();
    const localPoint = worldPoint.applyMatrix4(objectInverseMatrix);

    let closestEdge = null;
    let minDistance = threshold;

    // Check each edge in the geometry
    for (let i = 0; i < indexAttribute.count; i += 3) {
      const a = indexAttribute.getX(i);
      const b = indexAttribute.getX(i + 1);
      const c = indexAttribute.getX(i + 2);

      const edges = [
        [a, b], [b, c], [c, a]
      ];

      for (const [startIdx, endIdx] of edges) {
        const start = new THREE.Vector3()
          .fromBufferAttribute(positionAttribute, startIdx)
          .applyMatrix4(object.matrixWorld);
        
        const end = new THREE.Vector3()
          .fromBufferAttribute(positionAttribute, endIdx)
          .applyMatrix4(object.matrixWorld);

        const edgeDistance = this.distanceToLineSegment(worldPoint, start, end);
        
        if (edgeDistance < minDistance) {
          minDistance = edgeDistance;
          closestEdge = {
            start: start,
            end: end,
            startIndex: startIdx,
            endIndex: endIdx,
            distance: edgeDistance
          };
        }
      }
    }

    return closestEdge;
  }

  distanceToLineSegment(point, lineStart, lineEnd) {
    const line = new THREE.Line3(lineStart, lineEnd);
    const closestPoint = new THREE.Vector3();
    line.closestPointToPoint(point, true, closestPoint);
    return point.distanceTo(closestPoint);
  }

  // Visual highlighting methods
  createFaceHighlight(face, object) {
    const geometry = object.geometry;
    const positionAttribute = geometry.getAttribute('position');
    const indexAttribute = geometry.getIndex();

    if (!indexAttribute) return null;

    // Get the three vertices of the face
    const indices = [
      indexAttribute.getX(face.faceIndex * 3),
      indexAttribute.getX(face.faceIndex * 3 + 1),
      indexAttribute.getX(face.faceIndex * 3 + 2)
    ];

    const vertices = indices.map(idx => 
      new THREE.Vector3().fromBufferAttribute(positionAttribute, idx)
    );

    // Create a triangle geometry for highlighting
    const highlightGeometry = new THREE.BufferGeometry();
    const highlightVertices = new Float32Array([
      vertices[0].x, vertices[0].y, vertices[0].z,
      vertices[1].x, vertices[1].y, vertices[1].z,
      vertices[2].x, vertices[2].y, vertices[2].z
    ]);

    highlightGeometry.setAttribute('position', new THREE.BufferAttribute(highlightVertices, 3));
    
    const highlightMaterial = new THREE.MeshBasicMaterial({
      color: 0xffff00,
      transparent: true,
      opacity: 0.5,
      side: THREE.DoubleSide
    });

    const highlightMesh = new THREE.Mesh(highlightGeometry, highlightMaterial);
    highlightMesh.userData = { isHighlight: true, isSelectable: false };
    
    return highlightMesh;
  }

  createEdgeHighlight(edge) {
    const geometry = new THREE.BufferGeometry();
    const vertices = new Float32Array([
      edge.start.x, edge.start.y, edge.start.z,
      edge.end.x, edge.end.y, edge.end.z
    ]);

    geometry.setAttribute('position', new THREE.BufferAttribute(vertices, 3));
    
    const material = new THREE.LineBasicMaterial({
      color: 0xff00ff,
      linewidth: 4
    });

    const highlightLine = new THREE.Line(geometry, material);
    highlightLine.userData = { isHighlight: true, isSelectable: false };
    
    return highlightLine;
  }

  calculateFaceArea(face, object) {
    const geometry = object.geometry;
    const positionAttribute = geometry.getAttribute('position');
    const indexAttribute = geometry.getIndex();

    const indices = [
      indexAttribute.getX(face.faceIndex * 3),
      indexAttribute.getX(face.faceIndex * 3 + 1),
      indexAttribute.getX(face.faceIndex * 3 + 2)
    ];

    const vertices = indices.map(idx => 
      new THREE.Vector3().fromBufferAttribute(positionAttribute, idx)
    );

    // Calculate triangle area
    const a = vertices[0];
    const b = vertices[1];
    const c = vertices[2];

    const ab = new THREE.Vector3().subVectors(b, a);
    const ac = new THREE.Vector3().subVectors(c, a);
    const cross = new THREE.Vector3().crossVectors(ab, ac);

    return cross.length() / 2;
  }

  calculateEdgeLength(edge) {
    return edge.start.distanceTo(edge.end);
  }

  getFaceNormal(face) {
    return face.normal.clone();
  }
}

// Export as default as well for compatibility
export default EnhancedSelection;