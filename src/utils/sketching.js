import * as THREE from 'three';

export class SketchManager {
  constructor(scene) {
    this.scene = scene;
    this.sketchPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0); // XZ plane
    this.sketches = [];
    this.currentSketch = null;
    this.previewMesh = null;
    this.isDrawing = false;
  }

  startRectangle(startPoint) {
    this.isDrawing = true;
    this.currentSketch = {
      type: 'rectangle',
      points: [this.snapToGrid(startPoint)],
      vertices: []
    };
    this.createPreview();
  }

  updateRectangle(currentPoint) {
    if (!this.isDrawing || !this.currentSketch) return;

    const snappedPoint = this.snapToGrid(currentPoint);
    if (this.currentSketch.points.length === 1) {
      this.currentSketch.points[1] = snappedPoint;
      this.updatePreview();
    }
  }

  finishRectangle() {
    if (!this.isDrawing || !this.currentSketch || this.currentSketch.points.length < 2) {
      this.cancelSketch();
      return null;
    }

    const sketch = { ...this.currentSketch };
    this.sketches.push(sketch);
    this.isDrawing = false;
    this.currentSketch = null;
    this.removePreview();

    return sketch;
  }

  createPreview() {
    if (!this.currentSketch) return;

    const geometry = new THREE.BufferGeometry();
    const material = new THREE.LineBasicMaterial({ 
      color: 0x00ff00,
      linewidth: 2 
    });

    this.previewMesh = new THREE.Line(geometry, material);
    this.previewMesh.userData = { isPreview: true, isSelectable: false };
    this.scene.add(this.previewMesh);
  }

  updatePreview() {
    if (!this.previewMesh || !this.currentSketch || this.currentSketch.points.length < 2) return;

    const [p1, p2] = this.currentSketch.points;
    const vertices = this.createRectangleVertices(p1, p2);
    
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
    this.previewMesh.geometry.dispose();
    this.previewMesh.geometry = geometry;
  }

  removePreview() {
    if (this.previewMesh) {
      this.scene.remove(this.previewMesh);
      this.previewMesh.geometry.dispose();
      this.previewMesh.material.dispose();
      this.previewMesh = null;
    }
  }

  cancelSketch() {
    this.isDrawing = false;
    this.currentSketch = null;
    this.removePreview();
  }

  createRectangleVertices(p1, p2) {
    const vertices = new Float32Array([
      p1.x, 0, p1.z,  // Start
      p2.x, 0, p1.z,  // Right
      p2.x, 0, p2.z,  // Back
      p1.x, 0, p2.z,  // Left
      p1.x, 0, p1.z   // Close
    ]);
    return vertices;
  }

  snapToGrid(point, gridSize = 0.5) {
    return new THREE.Vector3(
      Math.round(point.x / gridSize) * gridSize,
      0,
      Math.round(point.z / gridSize) * gridSize
    );
  }

  getIntersectionPoint(mouse, camera) {
    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(mouse, camera);
    
    const intersectionPoint = new THREE.Vector3();
    const result = raycaster.ray.intersectPlane(this.sketchPlane, intersectionPoint);
    
    return result ? intersectionPoint : null;
  }

  createExtrudedMesh(sketch, height = 1) {
    if (sketch.type !== 'rectangle') return null;

    const [p1, p2] = sketch.points;
    const width = Math.abs(p2.x - p1.x);
    const depth = Math.abs(p2.z - p1.z);
    
    if (width < 0.1 || depth < 0.1) return null;

    // Create 2D shape
    const shape = new THREE.Shape();
    const minX = Math.min(p1.x, p2.x);
    const minZ = Math.min(p1.z, p2.z);
    
    shape.moveTo(minX, minZ);
    shape.lineTo(minX + width, minZ);
    shape.lineTo(minX + width, minZ + depth);
    shape.lineTo(minX, minZ + depth);
    shape.lineTo(minX, minZ);

    // Extrude geometry
    const extrudeSettings = {
      depth: height,
      bevelEnabled: false
    };

    const geometry = new THREE.ExtrudeGeometry(shape, extrudeSettings);
    geometry.rotateX(-Math.PI / 2); // Rotate to stand up
    
    const material = new THREE.MeshPhongMaterial({ 
      color: 0xf39c12,
      transparent: true,
      opacity: 0.8
    });

    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.y = height / 2; // Center vertically
    mesh.userData = { 
      type: 'extruded', 
      isSelectable: true,
      sketchData: sketch 
    };

    return mesh;
  }
}