const navToggle = document.querySelector(".nav-toggle");
const header = document.querySelector(".site-header");
const progressBar = document.querySelector(".scroll-progress");
const spotlight = document.querySelector(".cursor-spotlight");
const revealItems = document.querySelectorAll(".reveal");
const year = document.getElementById("year");
const magnetics = document.querySelectorAll(".magnetic");
const form = document.getElementById("contact-form");
const formStatus = document.querySelector(".form-status");
const navLinks = document.querySelectorAll(".nav-links a");
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (year) year.textContent = new Date().getFullYear();
requestAnimationFrame(() => document.body.classList.remove("is-loading"));

if (navToggle) {
  navToggle.addEventListener("click", () => {
    header.classList.toggle("nav-open");
    const expanded = navToggle.getAttribute("aria-expanded") === "true";
    navToggle.setAttribute("aria-expanded", String(!expanded));
  });
}
navLinks.forEach((link) => link.addEventListener("click", () => {
  header.classList.remove("nav-open");
  navToggle?.setAttribute("aria-expanded", "false");
}));

const updateProgress = () => {
  const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
  const progress = scrollHeight > 0 ? window.scrollY / scrollHeight : 0;
  if (progressBar) progressBar.style.transform = `scaleX(${progress})`;
  document.documentElement.style.setProperty("--scroll-progress", progress.toFixed(4));
  document.documentElement.style.setProperty("--hero-drift", `${Math.min(window.scrollY, window.innerHeight) * -0.11}px`);
  document.documentElement.style.setProperty("--section-drift", `${(window.scrollY % window.innerHeight) * -0.16}px`);
};
window.addEventListener("scroll", updateProgress, { passive: true });
window.addEventListener("load", updateProgress);
updateProgress();

if ("IntersectionObserver" in window && !prefersReducedMotion) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  revealItems.forEach((item, index) => {
    item.style.transitionDelay = `${Math.min(index % 3, 2) * 90}ms`;
    observer.observe(item);
  });
  document.documentElement.classList.add("motion-ready");
} else {
  revealItems.forEach((item) => item.classList.add("is-visible"));
}

window.addEventListener("mousemove", (event) => {
  if (!spotlight) return;
  spotlight.style.left = `${event.clientX}px`;
  spotlight.style.top = `${event.clientY}px`;
});

if (!prefersReducedMotion) {
  magnetics.forEach((button) => {
    button.addEventListener("mousemove", (event) => {
      const rect = button.getBoundingClientRect();
      button.style.transform = `translate(${(event.clientX - rect.left - rect.width / 2) * .08}px, ${(event.clientY - rect.top - rect.height / 2) * .12}px)`;
    });
    button.addEventListener("mouseleave", () => { button.style.transform = ""; });
  });

  document.querySelectorAll(".project-card").forEach((card) => {
    card.addEventListener("pointermove", (event) => {
      const bounds = card.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width - 0.5;
      const y = (event.clientY - bounds.top) / bounds.height - 0.5;
      card.style.transform = `perspective(900px) rotateY(${x * 5}deg) rotateX(${-y * 5}deg) translateY(-4px)`;
    });
    card.addEventListener("pointerleave", () => { card.style.transform = ""; });
  });
}

if (form) {
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (formStatus) formStatus.textContent = "Message prepared. I’ll get back to you soon.";
    form.reset();
  });
}

async function initThree() {
  if (prefersReducedMotion) return;
  try {
    const THREE = window.THREE;
    if (!THREE) {
      console.warn("Three.js did not load; continuing without the WebGL scene.");
      return;
    }
    const canvas = document.querySelector("#webgl");
    if (!canvas) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.set(0, 0, 9);

    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);

    const sculpture = new THREE.Group();
    const isNarrow = window.innerWidth < 700;
    sculpture.position.set(isNarrow ? 0.25 : 3.1, isNarrow ? -3.15 : 0.05, -0.8);
    sculpture.scale.setScalar(isNarrow ? 0.44 : 0.96);
    scene.add(sculpture);

    const violetWire = new THREE.MeshBasicMaterial({
      color: 0x927eff, wireframe: true, transparent: true, opacity: 0.66
    });
    const limeWire = new THREE.MeshBasicMaterial({
      color: 0xd8ff38, wireframe: true, transparent: true, opacity: 0.78
    });
    const orangeWire = new THREE.MeshBasicMaterial({
      color: 0xff6b35, wireframe: true, transparent: true, opacity: 0.42
    });

    const core = new THREE.Mesh(new THREE.IcosahedronGeometry(1.05, 2), violetWire);
    sculpture.add(core);

    const nucleus = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.57, 1),
      new THREE.MeshBasicMaterial({ color: 0xd8ff38, wireframe: true, transparent: true, opacity: 0.52 })
    );
    sculpture.add(nucleus);

    const ringA = new THREE.Mesh(new THREE.TorusGeometry(1.72, 0.012, 8, 160), limeWire);
    ringA.rotation.set(0.8, 0.35, 0.3);
    sculpture.add(ringA);
    const ringB = new THREE.Mesh(new THREE.TorusGeometry(2.04, 0.009, 8, 180), violetWire);
    ringB.rotation.set(1.12, -0.65, -0.4);
    sculpture.add(ringB);
    const ringC = new THREE.Mesh(new THREE.TorusGeometry(1.4, 0.008, 8, 140), orangeWire);
    ringC.rotation.set(-0.3, 0.95, 1.2);
    sculpture.add(ringC);

    const knot = new THREE.Mesh(
      new THREE.TorusKnotGeometry(0.92, 0.018, 180, 8, 2, 3),
      new THREE.MeshBasicMaterial({ color: 0xff6b35, wireframe: true, transparent: true, opacity: 0.56 })
    );
    sculpture.add(knot);

    const particleCount = 1150;
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      const i3 = i * 3;
      positions[i3] = (Math.random() - 0.5) * 22;
      positions[i3 + 1] = (Math.random() - 0.5) * 22;
      positions[i3 + 2] = (Math.random() - 0.5) * 12;
    }
    const particlesGeometry = new THREE.BufferGeometry();
    particlesGeometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const particles = new THREE.Points(
      particlesGeometry,
      new THREE.PointsMaterial({ color: 0xd8ff38, size: 0.027, transparent: true, opacity: 0.72 })
    );
    scene.add(particles);

    let mouseX = 0;
    let mouseY = 0;
    window.addEventListener("mousemove", (event) => {
      mouseX = (event.clientX / window.innerWidth - 0.5) * 2;
      mouseY = (event.clientY / window.innerHeight - 0.5) * 2;
    }, { passive: true });

    const clock = new THREE.Clock();
    const animate = () => {
      const elapsed = clock.getElapsedTime();
      const scroll = window.scrollY / Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);

      sculpture.rotation.x = elapsed * 0.12 + scroll * Math.PI * 2.4 + mouseY * 0.18;
      sculpture.rotation.y = elapsed * 0.18 + scroll * Math.PI * 3.2 + mouseX * 0.22;
      sculpture.rotation.z = elapsed * 0.04 - scroll * Math.PI * 1.5;
      sculpture.position.y = (window.innerWidth < 700 ? -3.15 : 0.05) +
        Math.sin(elapsed * 0.48) * (window.innerWidth < 700 ? 0.12 : 0.26) -
        (window.innerWidth < 700 ? 0 : scroll * 1.2);
      core.rotation.x = elapsed * 0.14;
      core.rotation.y = -elapsed * 0.09;
      nucleus.rotation.z = elapsed * 0.2;
      knot.rotation.x = elapsed * 0.35;
      knot.rotation.y = elapsed * 0.22;
      particles.rotation.y = elapsed * 0.012 + scroll * 0.5;
      particles.rotation.x = mouseY * 0.04;
      camera.position.x += (mouseX * 0.35 - camera.position.x) * 0.025;
      camera.position.y += (-mouseY * 0.25 - camera.position.y) * 0.025;

      renderer.render(scene, camera);
      requestAnimationFrame(animate);
    };
    animate();

    window.addEventListener("resize", () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      const narrow = window.innerWidth < 700;
      sculpture.position.x = narrow ? 0.25 : 3.1;
      sculpture.position.y = narrow ? -3.15 : 0.05;
      sculpture.scale.setScalar(narrow ? 0.44 : 0.96);
      renderer.setSize(window.innerWidth, window.innerHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    });
  } catch (error) {
    console.warn("Three.js scene unavailable:", error);
  }
}

initThree();

