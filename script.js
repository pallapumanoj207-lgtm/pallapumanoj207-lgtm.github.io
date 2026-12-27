// Mobile navigation
const menuButton = document.getElementById("menu-toggle");
const nav = document.getElementById("nav");

menuButton.addEventListener("click", () => {
  const isOpen = nav.classList.toggle("open");
  menuButton.setAttribute("aria-expanded", String(isOpen));
  menuButton.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
});

nav.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    nav.classList.remove("open");
    menuButton.setAttribute("aria-expanded", "false");
    menuButton.setAttribute("aria-label", "Open navigation");
  });
});

// Reveal elements as they enter the viewport when supported.
const revealElements = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
  document.documentElement.classList.add("js");
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  revealElements.forEach((element) => revealObserver.observe(element));
}

// Current year in the footer
document.getElementById("year").textContent = new Date().getFullYear();

// Interactive 3D particle background
const canvas = document.getElementById("space-canvas");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (window.THREE) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(
    65,
    window.innerWidth / window.innerHeight,
    0.1,
    100
  );
  camera.position.z = 8;

  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true
  });

  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);

  // Star-like particles
  const particleCount = window.innerWidth < 600 ? 550 : 1100;
  const positions = new Float32Array(particleCount * 3);
  const colors = new Float32Array(particleCount * 3);

  for (let i = 0; i < particleCount; i++) {
    const index = i * 3;
    positions[index] = (Math.random() - 0.5) * 24;
    positions[index + 1] = (Math.random() - 0.5) * 16;
    positions[index + 2] = (Math.random() - 0.5) * 18;

    const mint = Math.random() > 0.55;
    colors[index] = mint ? 0.55 : 0.34;
    colors[index + 1] = mint ? 0.96 : 0.68;
    colors[index + 2] = mint ? 0.82 : 1.0;
  }

  const particleGeometry = new THREE.BufferGeometry();
  particleGeometry.setAttribute(
    "position",
    new THREE.BufferAttribute(positions, 3)
  );
  particleGeometry.setAttribute(
    "color",
    new THREE.BufferAttribute(colors, 3)
  );

  const particleMaterial = new THREE.PointsMaterial({
    size: 0.025,
    vertexColors: true,
    transparent: true,
    opacity: 0.8,
    sizeAttenuation: true
  });

  const particles = new THREE.Points(particleGeometry, particleMaterial);
  scene.add(particles);

  // A subtle rotating wireframe object behind the page content
  const shapeGeometry = new THREE.IcosahedronGeometry(1.65, 1);
  const shapeMaterial = new THREE.MeshBasicMaterial({
    color: 0x9cf5d2,
    wireframe: true,
    transparent: true,
    opacity: 0.1
  });

  const shape = new THREE.Mesh(shapeGeometry, shapeMaterial);
  shape.position.set(3.4, 0.8, -2.7);
  scene.add(shape);

  const pointer = { x: 0, y: 0 };

  window.addEventListener("pointermove", (event) => {
    pointer.x = (event.clientX / window.innerWidth - 0.5) * 2;
    pointer.y = (event.clientY / window.innerHeight - 0.5) * 2;
  });

  function resizeScene() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  }

  window.addEventListener("resize", resizeScene);

  function animate() {
    if (!reducedMotion) {
      particles.rotation.y += 0.00035;
      particles.rotation.x += 0.00012;
      shape.rotation.x += 0.0015;
      shape.rotation.y += 0.002;
      camera.position.x += (pointer.x * 0.16 - camera.position.x) * 0.018;
      camera.position.y += (-pointer.y * 0.12 - camera.position.y) * 0.018;
      camera.lookAt(0, 0, 0);
    }

    renderer.render(scene, camera);

    if (!reducedMotion) {
      requestAnimationFrame(animate);
    }
  }

  animate();
}
