# Alejor-Dev · Portfolio 2.7

La rama `portfolio-v2` contiene el rediseño de [mi portfolio](https://rodriguez-alejo-portfolio.netlify.app/). El sitio estático usa Astro, TypeScript y fuentes locales. La portada carga una laptop de Three.js con editor animado y partículas. Conserva la ilustración SVG si falta WebGL o se solicita movimiento reducido o ahorro de datos. El laboratorio se carga al acercarse a la sección y proyecta las partículas 3D sobre Canvas 2D sin depender de WebGL.

## Desarrollo

Con Node.js 22 o 24, ejecutá `npm ci` y luego `npm run dev`. Las rutas de inicio son `/` y `/en/`. Ejecutá `npm test` para revisar tipos, compilar y validar las páginas y sus recursos locales. Usá `npm run preview` para revisar la compilación.

## Contenido

La sección Tecnologías permite explorar 50 herramientas por especialidad en cuadrícula o mapa. El mapa muestra hasta seis herramientas del filtro actual que comparten proyectos según las etiquetas de `src/data/projects.ts`. Cuando no hay coincidencias, conecta herramientas de la misma especialidad. Los iconos de Simple Icons se generan durante la compilación.

- Los primeros seis elementos de `src/data/projects.ts` generan páginas individuales en ambos idiomas.
- Las credenciales se editan en `src/data/certificates.ts`. Cada título y descripción incluye español e inglés, en ese orden. Si el enlace es `null`, se ofrece solicitar la credencial por correo. El buscador admite ambos idiomas y se combina con los filtros de institución y acceso. Los PDF bilingües están en `public/`.
- Ctrl o Cmd + K abre la búsqueda. La terminal acepta comandos predefinidos. La guía consulta el contenido local sin enviar preguntas a terceros.
- Los eventos públicos de GitHub se consultan al acercarse a «Sobre mí». La caché dura 15 minutos por pestaña. El enlace sigue disponible si falla la API.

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

## Sobre mí 2.4

El panel tiene tres pestañas. Usá las flechas, Inicio y Fin para cambiar de pestaña. La demostración arranca cuando aparece la entrada de la terminal y se interrumpe al escribir. El comando `reboot` permite repetirla.

- `help` muestra los comandos públicos. `Tab` completa un prefijo único y muestra alternativas si hay varias. Otra pulsación permite salir del campo.
- ↑ y ↓ recorren hasta 50 entradas en memoria. El historial se descarta al recargar. Los comandos se procesan en el navegador, sin ejecutar código del visitante.
- `matrix` activa y desactiva la lluvia de caracteres. Con movimiento reducido, la salida inicial y el fondo se muestran estáticos.
- `stats` muestra solo la actividad reciente de GitHub. El indicador muestra el evento de desarrollo más reciente que se encuentre entre los últimos 30 eventos públicos de la cuenta en sus propios repositorios. Si la API falla, se mantiene el enlace al perfil.

## Laboratorio 2.7

- En 3D, arrastrá o usá las flechas para rotar el nudo, la galaxia y la esfera. Podés cambiar la velocidad, la cantidad de partículas, el zoom y la paleta. La animación se detiene fuera de pantalla y arranca pausada con movimiento reducido.
- En Algoritmos, cambiá entre burbuja, selección e inserción para comparar el mismo conjunto inicial. Las barras naranjas indican comparaciones y las celestes, intercambios. Podés avanzar y retroceder un paso, reproducir o mezclar los valores.
- El editor muestra HTML básico y CSS local en un iframe aislado. Descarta scripts, formularios y recursos externos. Al recargar se pierde la edición.
- El botón de expansión solicita pantalla completa o usa un diálogo si el navegador no la permite. Para salir, volvé a pulsarlo o usá Escape.
- Para verificar los algoritmos con Node 22.6 o posterior, ejecutá `node --experimental-strip-types tests/lab.mjs`.
