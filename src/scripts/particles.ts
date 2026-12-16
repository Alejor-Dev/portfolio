const tau = Math.PI * 2;
const { cos, sin } = Math;
export function particleView(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d")!;
  const sprites = Array.from({ length: 2 }, () =>
    document.createElement("canvas"),
  );
  function paint(colors: string[]) {
    sprites.forEach((sprite, i) => {
      sprite.width = sprite.height = 32;
      const pen = sprite.getContext("2d")!;
      const radial = pen.createRadialGradient(16, 16, 0, 16, 16, 16);
      radial.addColorStop(0, "white");
      radial.addColorStop(0.18, colors[i]);
      radial.addColorStop(0.35, colors[i] + "65");
      radial.addColorStop(1, colors[i] + "00");
      pen.fillStyle = radial;
      pen.fillRect(0, 0, 32, 32);
    });
  }
  let pitch = 0,
    yaw = 0,
    phase = 0,
    zoom = 1,
    kind = 0;
  let cloud = new Float32Array();
  function rebuild(shape: number, count: number) {
    kind = shape;
    cloud = new Float32Array(count * 4);
    // A stable seed keeps the camera and existing points fixed when adding particles.
    let seed = 79;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < cloud.length; i += 4) {
      const u = random(),
        a = u * tau,
        b = random() * tau;
      let x, y, z;
      if (shape === 0) {
        const r = 0.64 + 0.26 * cos(3 * a);
        const tube = 0.115 + 0.035 * sin(9 * a) + 0.045 * random();
        x = (r + tube * cos(b)) * cos(2 * a);
        y = (r + tube * cos(b)) * sin(2 * a);
        z = 0.32 * sin(3 * a) + tube * sin(b);
      } else if (shape === 1) {
        const angle = 5 * u + ((i % 16) * tau) / 16 + (random() - 0.5) * 0.38;
        x = u * cos(angle);
        y = u * sin(angle);
        z = (random() - 0.5) * (0.22 - 0.17 * u);
      } else {
        z = u * 2 - 1;
        const ring = Math.sqrt(1 - z * z);
        x = ring * cos(b);
        y = ring * sin(b);
      }
      cloud.set([x, y, z, random()], i);
    }
  }
  function draw(dt = 0) {
    phase += dt;
    const w = canvas.width,
      h = canvas.height;
    const scale = Math.min(w, h) * 0.394 * zoom;
    const a = pitch + (kind === 1 ? 1 : 0.25),
      b = yaw + 0.52 * sin(phase * 0.7),
      c = phase * 0.34;
    const ca = cos(a),
      sa = sin(a),
      cb = cos(b),
      sb = sin(b),
      cc = cos(c),
      sc = sin(c);
    ctx.clearRect(0, 0, w, h);
    ctx.globalCompositeOperation = "lighter";
    for (let i = 0; i < cloud.length; i += 4) {
      let x = cloud[i],
        y = cloud[i + 1],
        z = cloud[i + 2];
      if (kind === 2) {
        const pulse =
          0.86 + 0.09 * sin(phase * 2 + z * 9) + 0.035 * cos(x * 10 + phase);
        x *= pulse;
        y *= pulse;
        z *= pulse;
      }
      const rx = x * cc - y * sc,
        ry = x * sc + y * cc;
      const px = rx * cb + z * sb,
        pz = z * cb - rx * sb;
      const py = ry * ca - pz * sa,
        depth = ry * sa + pz * ca;
      const perspective = 3.6 / (3.6 - depth);
      const size =
        Math.max(3, scale * 0.041) * perspective * (0.65 + cloud[i + 3]);
      ctx.globalAlpha = Math.min(1, 0.57 + 0.37 * depth);
      ctx.drawImage(
        sprites[depth + 0.24 * px > 0 ? 0 : 1],
        w / 2 + px * scale * perspective - size / 2,
        h / 2 + py * scale * perspective - size / 2,
        size,
        size,
      );
    }
  }
  new ResizeObserver(() => {
    const ratio = Math.min(devicePixelRatio, 2);
    canvas.width = canvas.clientWidth * ratio;
    canvas.height = canvas.clientHeight * ratio;
    draw();
  }).observe(canvas);
  let lx = 0,
    ly = 0;
  canvas.onpointerdown = (e) => {
    canvas.setPointerCapture(e.pointerId);
    lx = e.clientX;
    ly = e.clientY;
  };
  canvas.onpointermove = (e) => {
    if (!canvas.hasPointerCapture(e.pointerId)) return;
    pitch -= (e.clientY - ly) * 0.012;
    yaw += (e.clientX - lx) * 0.012;
    lx = e.clientX;
    ly = e.clientY;
    draw();
  };
  canvas.onkeydown = (e) => {
    if (!e.key.startsWith("Arrow")) return;
    e.preventDefault();
    yaw += e.key === "ArrowLeft" ? -0.15 : e.key === "ArrowRight" ? 0.15 : 0;
    pitch += e.key === "ArrowUp" ? 0.15 : e.key === "ArrowDown" ? -0.15 : 0;
    draw();
  };
  return {
    draw,
    paint,
    rebuild,
    setZoom(value: number) {
      zoom = value;
    },
    reset() {
      pitch = yaw = phase = 0;
    },
  };
}
