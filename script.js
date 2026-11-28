
const CONTACT = {
  Email: "",
  LinkedIn: "",
  GitHub: "",
  Instagram: ""
};

(function () {
  const box = document.getElementById("links");

  if (!box) return;

  Object.entries(CONTACT).forEach(([name, value]) => {
    if (!value || !value.trim()) return;

    const link = document.createElement("a");

    link.className = "btn";
    link.href = name === "Email" ? `mailto:${value}` : value;
    link.textContent = name;

    if (name !== "Email") {
      link.target = "_blank";
      link.rel = "noopener noreferrer";
    }

    box.appendChild(link);
  });

  if (!box.children.length) {
    const message = document.createElement("p");
    message.textContent = "Contact links coming soon.";
    box.appendChild(message);
  }
})();

(function () {
  const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  const canvas = document.getElementById("bg");

  if (!canvas || !window.THREE) return;

  const smallScreen =
    window.innerWidth < 760 ||
    window.matchMedia("(pointer: coarse)").matches;

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true
  });

  renderer.setPixelRatio(
    Math.min(window.devicePixelRatio, smallScreen ? 1.5 : 2)
  );

  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 100);
  camera.position.z = 12;

  scene.add(new THREE.AmbientLight(0xffffff, 0.85));

  const sun = new THREE.DirectionalLight(0xffffff, 0.9);
  sun.position.set(4, 6, 8);
  scene.add(sun);

  const glow = new THREE.PointLight(0xff8fb8, 1.1, 40);
  glow.position.set(-6, 2, 6);
  scene.add(glow);

  const heartShape = new THREE.Shape();

  heartShape.moveTo(0.25, 0.25);
  heartShape.bezierCurveTo(0.25, 0.25, 0.2, 0, 0, 0);
  heartShape.bezierCurveTo(-0.3, 0, -0.3, 0.35, -0.3, 0.35);
  heartShape.bezierCurveTo(-0.3, 0.55, -0.1, 0.77, 0.25, 0.95);
  heartShape.bezierCurveTo(0.6, 0.77, 0.8, 0.55, 0.8, 0.35);
  heartShape.bezierCurveTo(0.8, 0.35, 0.8, 0, 0.5, 0);
  heartShape.bezierCurveTo(0.35, 0, 0.25, 0.25, 0.25, 0.25);

  const heartGeometry = new THREE.ExtrudeGeometry(heartShape, {
    depth: 0.25,
    bevelEnabled: true,
    bevelThickness: 0.12,
    bevelSize: 0.1,
    bevelSegments: 5
  });

  heartGeometry.center();

  const colors = [
    0xff8fb8,
    0xffb3cf,
    0xf2719c,
    0xc9b1f5,
    0xffd1e1,
    0xe9a6ff
  ];

  const items = [];

  function random(min, max) {
    return min + Math.random() * (max - min);
  }

  const totalItems = smallScreen ? 14 : 26;

  for (let i = 0; i < totalItems; i++) {
    const isPearl = i % 4 === 3;

    const geometry = isPearl
      ? new THREE.SphereGeometry(0.3, 24, 24)
      : heartGeometry;

    const material = new THREE.MeshStandardMaterial({
      color: isPearl ? 0xffffff : colors[i % colors.length],
      roughness: 0.28,
      metalness: isPearl ? 0.4 : 0.05
    });

    const mesh = new THREE.Mesh(geometry, material);

    const scale = isPearl
      ? random(0.5, 1.1)
      : random(0.45, 1.4);

    mesh.scale.setScalar(scale);

    mesh.position.set(
      random(-13, 13),
      random(-9, 9),
      random(-6, 3)
    );

    mesh.rotation.set(
      random(0, 3),
      random(0, 3),
      random(0, 3)
    );

    mesh.userData = {
      speed: random(0.12, 0.35),
      spin: random(-0.6, 0.6),
      sway: random(0, 6),
      amplitude: random(0.2, 0.6)
    };

    scene.add(mesh);
    items.push(mesh);
  }

  const sparkleCount = smallScreen ? 110 : 240;
  const positions = new Float32Array(sparkleCount * 3);

  for (let i = 0; i < sparkleCount; i++) {
    positions[i * 3] = random(-18, 18);
    positions[i * 3 + 1] = random(-12, 12);
    positions[i * 3 + 2] = random(-8, 6);
  }

  const sparkleGeometry = new THREE.BufferGeometry();

  sparkleGeometry.setAttribute(
    "position",
    new THREE.BufferAttribute(positions, 3)
  );

  const sparkleCanvas = document.createElement("canvas");
  sparkleCanvas.width = 64;
  sparkleCanvas.height = 64;

  const context = sparkleCanvas.getContext("2d");

  const gradient = context.createRadialGradient(
    32, 32, 0,
    32, 32, 32
  );

  gradient.addColorStop(0, "#ffffff");
  gradient.addColorStop(0.35, "rgba(255,190,215,0.9)");
  gradient.addColorStop(1, "rgba(255,190,215,0)");

  context.fillStyle = gradient;
  context.fillRect(0, 0, 64, 64);

  const sparkleTexture = new THREE.CanvasTexture(sparkleCanvas);

  const sparkles = new THREE.Points(
    sparkleGeometry,
    new THREE.PointsMaterial({
      size: 0.35,
      map: sparkleTexture,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    })
  );

  scene.add(sparkles);

  let mouseX = 0;
  let mouseY = 0;

  const photo = document.getElementById("photo");

  window.addEventListener("pointermove", (event) => {
    mouseX = event.clientX / window.innerWidth - 0.5;
    mouseY = event.clientY / window.innerHeight - 0.5;

    if (photo && !reduceMotion && !smallScreen) {
      photo.style.transform =
        `rotateY(${mouseX * 10}deg) rotateX(${-mouseY * 8}deg)`;
    }
  });

  function resize() {
    renderer.setSize(
      window.innerWidth,
      window.innerHeight,
      false
    );

    camera.aspect = window.innerWidth / window.innerHeight;

    camera.position.z = camera.aspect < 1 ? 17 : 12;

    camera.updateProjectionMatrix();
  }

  window.addEventListener("resize", resize);
  resize();

  const clock = new THREE.Clock();

  function animate() {
    const elapsedTime = clock.getElapsedTime();
    const deltaTime = Math.min(clock.getDelta(), 0.05);

    const motion = reduceMotion ? 0 : 1;

    items.forEach((mesh) => {
      const data = mesh.userData;

      mesh.position.y += data.speed * deltaTime * 0.96 * motion;

      mesh.position.x +=
        Math.sin(elapsedTime * 0.6 + data.sway) *
        data.amplitude *
        0.004 *
        motion;

      mesh.rotation.y += data.spin * 0.01 * motion;
      mesh.rotation.x += data.spin * 0.004 * motion;

      if (mesh.position.y > 10) {
        mesh.position.y = -10;
        mesh.position.x = random(-13, 13);
      }
    });

    sparkles.rotation.y = elapsedTime * 0.015 * motion;

    sparkles.material.opacity =
      0.75 + Math.sin(elapsedTime * 2) * 0.25 * motion;

    const scrollProgress =
      window.scrollY /
      Math.max(1, document.body.scrollHeight - window.innerHeight);

    camera.position.x +=
      (mouseX * 2.2 - camera.position.x) * 0.04;

    camera.position.y +=
      (-mouseY * 1.6 - scrollProgress * 5 - camera.position.y) * 0.04;

    camera.lookAt(0, -scrollProgress * 5, 0);

    renderer.render(scene, camera);

    requestAnimationFrame(animate);
  }

  animate();
})();
