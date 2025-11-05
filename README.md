# React + Three.js CAD Editor

A minimal browser-based CAD editor built with React and Three.js, supporting primitive creation, 2D sketching, extrusion, and advanced selection features.

## 🚀 Features

- **Primitive Creation**: Box, Sphere, Cylinder
- **2D Sketching**: Rectangle drawing on grid plane with snap-to-grid
- **Extrusion**: Convert 2D sketches to 3D objects
- **Enhanced Selection**: Object, Face, and Edge selection with visual highlights
- **Transformations**: Move, Rotate, Scale with keyboard controls
- **Import/Export**: JSON scene serialization
- **Undo/Redo**: Full history management
- **Real-time Properties**: Dynamic properties panel

 Known Limitations

    Face/Edge selection works best with basic primitives

    Complex geometries may have selection accuracy issues

    No advanced sketching tools beyond rectangles

    Transformations apply to entire objects, not individual faces/edges

## 🛠️ Installation

```bash
# Clone the repository
git clone <repository-url>
cd cad-editor

# Install dependencies
npm install

# Start development server
npm start