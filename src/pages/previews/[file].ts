import sharp from "sharp";
import { projects } from "../../data/projects";
import type { APIRoute } from "astro";

export function getStaticPaths() {
  return projects
    .filter((p) => p.preview)
    .flatMap((p) =>
      [480, 960].map((width) => ({
        params: { file: p.slug + "-" + width + ".webp" },
        props: { source: p.image, width },
      })),
    );
}
export const GET: APIRoute = async ({ props }) => {
  const bytes = await sharp("public" + props.source)
    .resize({ width: props.width, withoutEnlargement: true })
    .webp({ quality: 84 })
    .toBuffer();
  return new Response(new Uint8Array(bytes), {
    headers: { "Content-Type": "image/webp" },
  });
};
