import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { surface, editor } from "./display";

export function mount(host: HTMLElement, still: () => boolean) {
  const compact = matchMedia("(max-width: 720px)").matches;
  const renderer = new T.WebGLRenderer({
    alpha: true,
    antialias: true,
    powerPreference: "low-power",
  });
  const canvas = renderer.domElement;
  canvas.setAttribute("aria-hidden", "true");
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-4.45, 4.45, 3.49, -3.49, 0.1, 40);
  camera.position.set(5, 5.1, 9);
  camera.lookAt(0, 0, 0);
  const rig = new T.Group(),
    machine = new T.Group();
  scene.add(rig);
  rig.add(machine);
  const cyan = 0x5dfbff,
    violet = 0xac78ff;
  const metal = (color: number) =>
    new T.MeshStandardMaterial({ color, roughness: 0.34, metalness: 0.48 });
  const neon = (color: number) => new T.MeshBasicMaterial({ color });
  function box(
    parent: T.Object3D,
    w: number,
    h: number,
    d: number,
    r: number,
    material: T.Material,
    x: number,
    y: number,
    z: number,
  ) {
    const mesh = new T.Mesh(new RoundedBoxGeometry(w, h, d, 2, r), material);
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
  }
  const alloy = metal(0x7188c0),
    dark = metal(0x111b39),
    light = neon(cyan),
    purple = neon(violet);
  scene.add(new T.HemisphereLight(0xddeaff, 0x7639ff, 1.55));
  for (const [color, x, y, z, intensity] of [
    [0x62eaff, -5, 5, 3, 3.9],
    [0xb475ff, 5, 2, -4, 6],
    [0xbacaff, 2, 6, 6, 1.7],
  ]) {
    const lamp = new T.DirectionalLight(color, intensity);
    lamp.position.set(x, y, z);
    scene.add(lamp);
  }
  const glow = surface(128, 128),
    gradient = glow.ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  gradient.addColorStop(0, "white");
  gradient.addColorStop(0.19, "#ffffff8c");
  gradient.addColorStop(1, "#ffffff00");
  glow.ctx.fillStyle = gradient;
  glow.ctx.fillRect(0, 0, 128, 128);
  function halo(
    parent: T.Object3D,
    x: number,
    y: number,
    z: number,
    color: number,
    size: number,
    opacity: number,
  ) {
    const s = new T.Sprite(
      new T.SpriteMaterial({
        map: glow.texture,
        color,
        transparent: true,
        opacity,
        blending: T.AdditiveBlending,
        depthWrite: false,
      }),
    );
    s.position.set(x, y, z);
    s.scale.setScalar(size);
    parent.add(s);
    return s;
  }
  // Layered plinth and illuminated chassis.
  box(rig, 5.12, 0.23, 3.6, 0.11, dark, 0, -1.48, 0);
  box(rig, 5.08, 0.035, 3.56, 0.017, purple, 0, -1.37, 0);
  box(rig, 5.12, 0.16, 3.6, 0.078, dark, 0, -1.28, 0);
  box(rig, 4.98, 0.025, 3.46, 0.012, light, 0, -1.196, 0);
  box(rig, 4.96, 0.03, 3.44, 0.014, metal(0x233664), 0, -1.18, 0);
  halo(rig, 0, -1.4, 0, violet, 7, 0.36);
  box(machine, 4.5, 0.16, 2.92, 0.078, alloy, 0, -0.91, 0);
  box(machine, 4.49, 0.018, 2.91, 0.009, light, 0, -0.965, 0);
  box(machine, 4.16, 0.032, 1.62, 0.016, dark, 0, -0.83, -0.39);
  box(machine, 1.52, 0.024, 0.78, 0.012, metal(0x435790), 0, -0.824, 0.9);
  box(machine, 1.44, 0.01, 0.71, 0.005, alloy, 0, -0.807, 0.9);
  box(machine, 0.65, 0.036, 0.015, 0.007, dark, 0, -0.86, 1.46);
  // Reuse a single geometry and draw call for the backlit keys.
  const keys = new T.InstancedMesh(
    new RoundedBoxGeometry(0.247, 0.054, 0.217, 1, 0.025),
    metal(0x101931),
    84,
  );
  const key = new T.Object3D();
  let k = 0;
  for (let row = 0; row < 6; row++)
    for (let col = 0; col < 14; col++) {
      if (row === 5 && col > 4 && col <= 9) continue;
      const space = row === 5 && col === 4;
      key.position.set(
        space ? 0 : (col - 6.5) * 0.292,
        -0.785,
        -1.04 + row * 0.26,
      );
      key.scale.x = space ? 6.85 : 1;
      key.updateMatrix();
      keys.setMatrixAt(k++, key.matrix);
    }
  keys.count = k;
  machine.add(keys);
  const lid = new T.Group();
  machine.add(lid);
  lid.position.set(0, -0.84, -1.36);
  lid.rotation.x = -0.17;
  box(lid, 4.48, 2.83, 0.145, 0.07, alloy, 0, 1.42, 0);
  box(lid, 4.42, 2.78, 0.046, 0.023, dark, 0, 1.42, 0.074);
  box(lid, 4.22, 2.49, 0.011, 0.005, light, 0, 1.44, 0.1);
  const display = editor();
  const screen = new T.Mesh(
    new T.PlaneGeometry(4.19, 2.46),
    new T.MeshBasicMaterial({ map: display.texture }),
  );
  screen.position.set(0, 1.44, 0.11);
  lid.add(screen);
  box(lid, 0.06, 0.03, 0.014, 0.007, light, 0, 2.747, 0.101);
  halo(lid, -2, 2.7, 0.1, cyan, 1.1, 0.48);
  halo(machine, 2.1, -0.95, 1.46, violet, 1.2, 0.6);
  // Small glass tiles are positioned in camera space to frame the computer.
  const chips = [
    ["</>", -3, 0.45],
    ["AI", 3.35, 1.78],
    ["SQL", 3.44, -0.78],
    ["{ }", -2.82, -2.06],
  ] as const;
  const tiles = chips.map(([label, x, y], i) => {
    const tile = new T.Group();
    const face = surface(256, 208),
      c = face.ctx;
    const color = i % 2 ? "#cb9aff" : "#67faff";
    c.fillStyle = "#0a1735";
    c.fillRect(0, 0, 256, 208);
    c.font = "bold 96px monospace";
    c.fillStyle = color;
    c.textAlign = "center";
    c.fillText(label, 128, 137);
    box(tile, 1.02, 0.84, 0.14, 0.065, i % 2 ? purple : light, 0, 0, 0);
    box(tile, 1, 0.82, 0.15, 0.06, dark, 0, 0, 0.013);
    const text = new T.Mesh(
      new T.PlaneGeometry(0.9, 0.72),
      new T.MeshBasicMaterial({ map: face.texture }),
    );
    text.position.z = 0.096;
    tile.add(text);
    tile.position.set(x, y, 3.4).applyQuaternion(camera.quaternion);
    tile.quaternion.copy(camera.quaternion);
    tile.rotateY(i % 2 ? 0.41 : -0.41);
    tile.rotateX(-0.16);
    halo(tile, 0, 0, -0.2, i % 2 ? violet : cyan, 2, 0.36);
    scene.add(tile);
    return { tile, base: tile.position.clone() };
  });
  const pulses = [0, 1].map((i) => {
    const orbit = new T.Group();
    scene.add(orbit);
    orbit.rotation.set(0.25, i * 0.22, i ? -0.16 : 0.22);
    const path = new T.EllipseCurve(0, 0, 3.84, 2.76, 0, Math.PI * 2);
    const points = path.getPoints(128).map((p) => new T.Vector3(p.x, 0, p.y));
    orbit.add(
      new T.Line(
        new T.BufferGeometry().setFromPoints(points),
        new T.LineBasicMaterial({
          color: i ? violet : cyan,
          opacity: 0.34,
          transparent: true,
        }),
      ),
    );
    const dot = new T.Mesh(
      new T.SphereGeometry(0.044, 10, 8),
      i ? purple : light,
    );
    orbit.add(dot);
    halo(dot, 0, 0, 0, i ? violet : cyan, 0.53, 1);
    return dot;
  });
  const n = compact ? 124 : 270;
  const coords = new Float32Array(n * 3),
    colors = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const angle = i * 2.4,
      r = 1.7 + 2.55 * (((i * 37) % 101) / 101);
    coords.set(
      [
        r * Math.cos(angle),
        r * 0.79 * Math.sin(angle),
        Math.sin(i * 33) * 1.45,
      ],
      i * 3,
    );
    new T.Color(i % 3 ? cyan : violet).toArray(colors, i * 3);
  }
  const geometry = new T.BufferGeometry(),
    positions = new T.BufferAttribute(coords.slice(), 3);
  geometry.setAttribute("position", positions);
  geometry.setAttribute("color", new T.BufferAttribute(colors, 3));
  const stars = new T.Points(
    geometry,
    new T.PointsMaterial({
      size: compact ? 4 : 6,
      map: glow.texture,
      transparent: true,
      depthWrite: false,
      opacity: 0.89,
      vertexColors: true,
      blending: T.AdditiveBlending,
    }),
  );
  stars.quaternion.copy(camera.quaternion);
  stars.position.set(0, 0, -3.3).applyQuaternion(camera.quaternion);
  scene.add(stars);
  const target = new T.Vector2(),
    cursor = new T.Vector2();
  let hovering = false;
  host.onpointermove = (e) => {
    const rect = host.getBoundingClientRect();
    hovering = true;
    target.set(
      (2 * (e.clientX - rect.left)) / rect.width - 1,
      1 - (2 * (e.clientY - rect.top)) / rect.height,
    );
  };
  host.onpointerleave = host.onpointercancel = () => {
    target.set(0, 0);
    hovering = false;
  };
  host.onpointerup = (e) => {
    if (e.pointerType === "touch") {
      target.set(0, 0);
      hovering = false;
    }
  };
  let visible = true,
    lost = false,
    request = 0,
    last = 0,
    time = 2.4;
  function draw(dt: number) {
    const scroll = Number(host.dataset.travel || 0);
    cursor.lerp(target, 1 - Math.exp(-6 * dt));
    rig.rotation.y =
      cursor.x * 0.28 + scroll * 0.54 + Math.sin(time * 0.55) * 0.048;
    rig.rotation.x = -cursor.y * 0.115 + scroll * 0.15;
    machine.position.y = 0.055 * Math.sin(time * 1.35);
    camera.zoom = 1 + scroll * 0.31;
    camera.updateProjectionMatrix();
    tiles.forEach(({ tile, base }, i) => {
      tile.position.copy(base).multiplyScalar(1 + scroll * 0.38);
      tile.position.y += 0.1 * Math.sin(time * 1.1 + i * 1.7);
      tile.position.x += cursor.x * 0.12;
    });
    pulses.forEach((dot, i) => {
      const phase = time * (i ? -0.62 : 0.73) + i * Math.PI;
      dot.position.set(3.84 * Math.cos(phase), 0, 2.76 * Math.sin(phase));
    });
    for (let i = 0; i < n; i++) {
      const j = i * 3;
      const x = coords[j] + 0.1 * Math.sin(time * 0.54 + i),
        y = coords[j + 1] + 0.13 * Math.cos(time * 0.69 + i);
      const dx = x - cursor.x * 4.45,
        dy = y - cursor.y * 3.49;
      const push = hovering ? Math.exp(-2.5 * (dx * dx + dy * dy)) * 1.5 : 0;
      positions.setXYZ(i, x + dx * push, y + dy * push, coords[j + 2]);
    }
    positions.needsUpdate = true;
    display.draw(time);
    renderer.render(scene, camera);
  }
  function frame(now: number) {
    request = 0;
    if (still() || !visible || document.hidden || lost) return;
    if (now - last >= (compact ? 33 : 20)) {
      const dt = Math.min(0.065, (now - last) / 1000);
      time += dt;
      last = now;
      draw(dt);
    }
    request = requestAnimationFrame(frame);
  }
  function resume() {
    if (!request && !lost && visible && !still() && !document.hidden)
      request = requestAnimationFrame(frame);
  }
  function resize() {
    const w = host.clientWidth;
    if (!w || lost) return;
    renderer.setPixelRatio(Math.min(devicePixelRatio, compact ? 1.35 : 1.8));
    renderer.setSize(w, Math.round((w * 510) / 650), false);
    draw(0);
  }
  resize();
  host.append(canvas);
  host.classList.add("live");
  new ResizeObserver(resize).observe(host);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    resume();
  }).observe(host);
  document.addEventListener("visibilitychange", resume);
  host.addEventListener("motionchange", resume);
  canvas.addEventListener("webglcontextlost", (e) => {
    e.preventDefault();
    lost = true;
    host.classList.remove("live");
  });
  canvas.addEventListener("webglcontextrestored", () => {
    lost = false;
    resize();
    host.classList.add("live");
    resume();
  });
  resume();
}
