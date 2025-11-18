// Import Three.js modules
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

// Scene setup
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

// Initialize OrbitControls
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true; // Enable smooth damping (inertia)
controls.dampingFactor = 0.05;
controls.screenSpacePanning = false; // Prevent panning along screen space
controls.minDistance = 1; // Minimum zoom distance
controls.maxDistance = 50; // Maximum zoom distance
controls.enabled = false; // Disable by default, enable only on hover

// Vertex Shader - Simple pass-through with some enhancements
const vertexShader = `
    uniform float u_time;
    varying vec2 vUv;
    varying vec3 vNormal;
    varying vec3 vPosition;
    
    void main() {
        vUv = uv;
        vNormal = normalize(normalMatrix * normal);
        vec4 pos = modelViewMatrix * vec4(position, 1.0);
        vPosition = pos.xyz;
        gl_Position = projectionMatrix * pos;
    }
`;

// Fragment Shader - Enhanced glowing effect
const fragmentShader = `
    uniform float u_time;
    varying vec2 vUv;
    varying vec3 vNormal;
    varying vec3 vPosition;
    
    void main() {
        // Create base colorful effect using sine waves
        float r = sin(u_time * 0.001 + vUv.x * 3.14159 * 2.0) * 0.5 + 0.5;
        float g = sin(u_time * 0.002 + vUv.y * 3.14159 * 2.0 + 2.0) * 0.5 + 0.5;
        float b = sin(u_time * 0.003 + (vUv.x + vUv.y) * 3.14159 + 4.0) * 0.5 + 0.5;
        
        vec3 color = vec3(r, g, b);
        
        // Add glowing effect that's always visible
        float glowIntensity = 0.4;
        vec3 glowColor = vec3(1.0, 1.0, 1.0); // White glow
        
        // Make glow stronger at edges for a halo effect
        vec3 viewDir = normalize(-vPosition);
        float fresnel = pow(1.0 - dot(vNormal, viewDir), 2.0);
        float glow = fresnel * glowIntensity;
        
        // Combine base color with glow
        vec3 finalColor = color + glow * glowColor;
        
        // Ensure the color is always bright (minimum brightness)
        float brightness = dot(finalColor, vec3(0.299, 0.587, 0.114));
        if (brightness < 0.3) {
            // Boost darker colors to maintain visibility
            finalColor = mix(finalColor, vec3(0.3), 0.5);
        }
        
        gl_FragColor = vec4(finalColor, 1.0);
    }
`;

// Create shader material
const shaderMaterial = new THREE.ShaderMaterial({
    vertexShader: vertexShader,
    fragmentShader: fragmentShader,
    uniforms: {
        u_time: { value: 0.0 }
    },
    side: THREE.DoubleSide // Ensure both sides are visible
});

// Create plane geometry
const planeGeometry = new THREE.PlaneGeometry(4, 4, 32, 32);
const plane = new THREE.Mesh(planeGeometry, shaderMaterial);
scene.add(plane);

// Position camera
camera.position.z = 5;

// Auto-rotation state
let autoRotate = true;

// Raycaster for detecting mouse over plane
const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();

// Mouse move event to track position
renderer.domElement.addEventListener('mousemove', (event) => {
    // Calculate mouse position in normalized device coordinates
    mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
});

// Mouse enter/leave events for the canvas
renderer.domElement.addEventListener('mouseenter', () => {
    // Check if mouse is over the plane
    raycaster.setFromCamera(mouse, camera);
    const intersects = raycaster.intersectObject(plane);
    
    if (intersects.length > 0) {
        controls.enabled = true;
        autoRotate = false;
    }
});

renderer.domElement.addEventListener('mouseleave', () => {
    controls.enabled = false;
    autoRotate = true;
});

// Also check periodically if mouse moves onto/off the plane while staying in canvas
function checkMouseOverPlane() {
    raycaster.setFromCamera(mouse, camera);
    const intersects = raycaster.intersectObject(plane);
    
    if (intersects.length > 0 && autoRotate) {
        // Mouse moved onto plane
        controls.enabled = true;
        autoRotate = false;
    } else if (intersects.length === 0 && !autoRotate) {
        // Mouse moved off plane
        controls.enabled = false;
        autoRotate = true;
    }
}

// Animation loop
function animate() {
    requestAnimationFrame(animate);
    
    // Check if mouse is over plane
    checkMouseOverPlane();
    
    // Update time uniform
    shaderMaterial.uniforms.u_time.value = performance.now();
    
    // Update controls
    controls.update();
    
    // Auto-rotate when not hovering over plane
    if (autoRotate) {
        plane.rotation.x += 0.005;
        plane.rotation.y += 0.003;
    }
    
    renderer.render(scene, camera);
}

// Handle window resize
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

// Start animation
animate();