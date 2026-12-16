# Alejor-Dev · Portfolio 2.0

La rama `portfolio-v2` contiene el rediseño de [mi portfolio](https://rodriguez-alejo-portfolio.netlify.app/). El sitio estático usa Astro, TypeScript y fuentes locales. La portada usa SVG y CSS. El laboratorio carga Three.js al iniciar la simulación.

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
