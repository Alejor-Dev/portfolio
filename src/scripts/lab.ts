import {
  Scene,
  PerspectiveCamera,
  WebGLRenderer,
  IcosahedronGeometry,
  Points,
  PointsMaterial,
  WireframeGeometry,
  LineSegments,
  LineBasicMaterial,
  Group,
} from "three";
export function launch(host: HTMLElement, still: () => boolean) {
  const renderer = new WebGLRenderer({ alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new Scene(),
    camera = new PerspectiveCamera(45, 16 / 9, 0.1, 12);
  camera.position.z = 3;
  const group = new Group(),
    shape = new IcosahedronGeometry(1, 2);
  group.add(
    new Points(shape, new PointsMaterial({ color: 0x68ecff, size: 0.046 })),
    new LineSegments(
      new WireframeGeometry(shape),
      new LineBasicMaterial({
        color: 0x9365ff,
        transparent: true,
        opacity: 0.45,
      }),
    ),
  );
  scene.add(group);
  const canvas = renderer.domElement;
  canvas.tabIndex = 0;
  canvas.setAttribute("aria-label", "3D · ← ↑ → ↓");
  host.replaceChildren(canvas);
  new ResizeObserver(() => {
    renderer.setSize(host.clientWidth, host.clientHeight, false);
    renderer.render(scene, camera);
  }).observe(host);
  let visible = false;
  new IntersectionObserver(
    ([entry]) => (visible = entry.isIntersecting),
  ).observe(host);
  canvas.onpointerdown = (e) => canvas.setPointerCapture(e.pointerId);
  canvas.onpointermove = (e) => {
    if (canvas.hasPointerCapture(e.pointerId)) {
      group.rotation.x += e.movementY * 0.012;
      group.rotation.y += e.movementX * 0.012;
      renderer.render(scene, camera);
    }
  };
  const rotate = (key: string) => {
    group.rotation.y +=
      key === "ArrowLeft" ? -0.15 : key === "ArrowRight" ? 0.15 : 0;
    group.rotation.x +=
      key === "ArrowUp" ? -0.15 : key === "ArrowDown" ? 0.15 : 0;
    renderer.render(scene, camera);
  };
  canvas.onkeydown = (e) => {
    if (!e.key.startsWith("Arrow")) return;
    e.preventDefault();
    rotate(e.key);
  };
  const controls = document.getElementById("rotate")!;
  controls.hidden = false;
  controls
    .querySelectorAll("button")
    .forEach((btn) => (btn.onclick = () => rotate(btn.dataset.direction!)));
  let last = 0;
  renderer.setAnimationLoop((time) => {
    if (!visible || still() || time - last < 32) return;
    group.rotation.y += Math.min(time - last, 50) * 0.0003;
    last = time;
    renderer.render(scene, camera);
  });
  canvas.focus();
}
