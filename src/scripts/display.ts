import { CanvasTexture, SRGBColorSpace } from "three";

export function surface(width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d")!;
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return { ctx, texture };
}

// Paint only the editor, and upload a new texture only when a character changes.
export function editor() {
  const { ctx: c, texture } = surface(1024, 600);
  const lines = [
    "const alejo = {",
    '  role: "Full-Stack",',
    '  stack: ["Astro", "Node.js"],',
    '  focus: ["APIs", "AI", "Web"]',
    "};",
    "",
    "async function build(idea) {",
    "  const app = await create(idea);",
    "  return app.deploy();",
    "}",
    "",
    'build("portfolio.v2.2");',
  ];
  const code = lines.join("\n");
  let last = -1;
  return {
    texture,
    draw(time: number) {
      const phase = time % 12;
      const length = Math.floor(Math.min(code.length, 90 + phase * 16));
      const blink = Math.floor(time * 2) % 2;
      if (last === length * 2 + blink) return;
      last = length * 2 + blink;
      const bg = c.createLinearGradient(0, 0, 1024, 600);
      bg.addColorStop(0, "#06162f");
      bg.addColorStop(1, "#160c35");
      c.fillStyle = bg;
      c.fillRect(0, 0, 1024, 600);
      c.fillStyle = "#18284b";
      c.fillRect(0, 0, 1024, 68);
      ["#ff7199", "#ffca74", "#42ebcb"].forEach((color, i) => {
        c.fillStyle = color;
        c.beginPath();
        c.arc(34 + i * 29, 34, 9, 0, Math.PI * 2);
        c.fill();
      });
      c.font = "bold 29px monospace";
      c.fillStyle = "#b4c8ed";
      c.fillText("alejor.dev / index.ts", 321, 45);
      c.fillStyle = "#4ae7ff";
      c.fillText("</>", 920, 45);
      const visible = code.slice(0, length).split("\n");
      c.font = "bold 40px monospace";
      visible.forEach((line, i) => {
        const y = 115 + i * 42;
        c.fillStyle = "#7185ba";
        c.fillText(String(i + 1).padStart(2), 19, y);
        let x = 103;
        for (const token of line.split(/("[^"]*"?|\b\w+\b)/)) {
          c.fillStyle = token.startsWith('"')
            ? "#50efd7"
            : /^(const|return|async|await|function)$/.test(token)
              ? "#ca95ff"
              : /^(create|deploy|build|alejo)$/.test(token)
                ? "#4ad9ff"
                : "#d3e1ff";
          c.fillText(token, x, y);
          x += c.measureText(token).width;
        }
        if (i === visible.length - 1 && !blink) {
          c.fillStyle = "#6cffff";
          c.fillRect(x + 2, y - 31, 6, 38);
        }
      });
      texture.needsUpdate = true;
    },
  };
}
