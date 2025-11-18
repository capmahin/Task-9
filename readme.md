# Three.js Shader with OrbitControls

This project demonstrates a Three.js shader implementation with interactive OrbitControls that activate on hover.

## Features

### Script.js Implementation
- Created a Three.js scene with a rotating colored plane
- Implemented custom vertex and fragment shaders for dynamic coloring
- Added automatic rotation that runs by default
- Integrated OrbitControls for interactive camera manipulation
- Configured hover detection to enable/disable controls:
  - Automatic rotation active by default
  - OrbitControls activate only when mouse hovers over the plane
  - Controls disable and auto-rotation resumes when mouse leaves the plane
- Enhanced shader with glowing effect:
  - Added Fresnel-based glow for edge highlighting
  - Implemented minimum brightness to ensure visibility
  - Created dynamic color patterns that evolve over time
- Enabled double-sided rendering for better visibility
- Added antialiasing for smoother visuals

### Index.html Implementation
- Loaded Three.js library from CDN
- Included OrbitControls library from CDN
- Set up basic HTML structure with proper styling
- Linked to the script.js file for functionality

## How to Use
1. Open index.html in a web browser
2. Watch the plane automatically rotate with dynamic colors
3. Hover your mouse over the plane to enable interactive controls:
   - Drag to rotate the view
   - Scroll to zoom in/out
4. Move mouse away from the plane to resume automatic rotation

## Dependencies
- Three.js (r128)
- OrbitControls (from Three.js examples)