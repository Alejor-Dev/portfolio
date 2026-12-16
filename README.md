# Alejor-Dev · Portfolio 2.3

La rama `portfolio-v2` contiene el rediseño de [mi portfolio](https://rodriguez-alejo-portfolio.netlify.app/). El sitio estático usa Astro, TypeScript y fuentes locales. La portada carga una laptop de Three.js con editor animado y partículas. Conserva la ilustración SVG si falta WebGL o se solicita movimiento reducido o ahorro de datos. El laboratorio comparte Three.js y carga su simulación bajo demanda.

## Desarrollo

Con Node.js 22 o 24, ejecutá `npm ci` y luego `npm run dev`. Las rutas de inicio son `/` y `/en/`. Ejecutá `npm test` para revisar tipos, compilar y validar las páginas y sus recursos locales. Usá `npm run preview` para revisar la compilación.

## Contenido

- Los primeros seis elementos de `src/data/projects.ts` generan páginas individuales en ambos idiomas.
- Las credenciales se editan en `src/data/certificates.ts`. Los PDF bilingües están en `public/`.
- Ctrl o Cmd + K abre la búsqueda. La terminal acepta comandos predefinidos. La guía consulta el contenido local sin enviar preguntas a terceros.
- El perfil público de GitHub se consulta al mostrar la sección de tecnologías. La caché dura 15 minutos por pestaña. El enlace sigue disponible si falla la API.

## Netlify

El sitio se compila en `dist`. El formulario requiere detección de formularios en Netlify y un despliegue que incluya esta versión. Verificá la recepción de una prueba en el panel de Forms antes de anunciarlo. El servidor local no procesa mensajes.

Mientras no esté habilitada la detección, el formulario abre un borrador en la aplicación de correo del visitante. El envío requiere su intervención.

## Probar la portada 2.2

1. Mové el puntero sobre la laptop y verificá la inclinación y la respuesta de las partículas.
2. Bajá hasta Proyectos y volvé al inicio. La cámara y la entrada de las tarjetas siguen el desplazamiento en ambos sentidos.
3. Pausá desde la portada y recargá. La preferencia debe conservarse. Activá las animaciones para volver al modelo 3D.
4. Con movimiento reducido, verificá que la ilustración estática aparezca y que los proyectos sigan accesibles sin animación.

## Galería 2.3

Cada proyecto tiene una tarjeta con un recorrido ilustrado de tres pasos. Los textos bilingües y el color de cada tarjeta se definen por slug en `src/data/gallery.ts`. Las ilustraciones se generan en `src/components/Hologram.astro`. El visor solicita las capturas disponibles al elegir «Ver captura».

Con el visor abierto, las flechas izquierda y derecha recorren la selección filtrada. Escape cierra el visor. Elegir un paso detiene el avance automático. La preferencia de movimiento reducido desactiva las animaciones y conserva los controles manuales.
