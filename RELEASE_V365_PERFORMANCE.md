# Cinema V3.6.5 - Performance & Motion

Incremental sobre Cinema V3.6.4 (optimización de portadas). Solo tienda pública.

## Cambios
- `StoreImage`: primeras dos tarjetas de cada listado de personajes/productos se cargan directamente, primera con prioridad alta. Resto: un observador compartido, margen de precarga 320 px vertical y 160 px horizontal, máximo cuatro imágenes diferidas admitidas a la vez. Las salidas del área visible cancelan la espera, no las descargas ya iniciadas. Los errores, cargas y desmontajes liberan plazas. Sin JavaScript, las imágenes diferidas usan `noscript` y lazy loading nativo. Las tarjetas renderizadas estáticamente conservan lazy loading nativo.
- Universos: una sola copia del carril, con botones manuales, desplazamiento táctil/nativo; no autoavance de imágenes. Se conserva el carril de franquicias y el hero original.
- Galería: imágenes no activas con carga diferida nativa y decodificación asíncrona. Conserva todas las perspectivas, visor y las reglas de contenido existentes.
- Efectos: transiciones entre documentos del mismo origen donde el navegador admite View Transitions; entrada de imágenes de 200 ms, sin retrasar navegación ni primera imagen. Respeta preferencias de movimiento reducido. Sin bibliotecas adicionales. El efecto de foco en tarjeta de producto ya no renderiza React por cada movimiento del ratón.
- Cosplays: consulta de propietarios agrupada, consulta de etiquetas con join indexable (ID de personaje de relación TEXT), universos y límites; cuatro llamadas en fallo de caché. Mantiene caché pública de 60 s existente, paginación y seguridad de portadas. No cambia D1, R2, claves, URLs ni dependencias de tablas.

## Instalación (Git Bash, dentro de 3dprintcatalogue)
Verificar que V3.6.4 esté en main. Guardar el parche en el repositorio.

```bash
git switch main && git pull --ff-only origin main && git switch -c feature/performance-motion-v365
```

```bash
git -c core.whitespace=cr-at-eol apply --check DCIMPRESS3D_V365_PERFORMANCE_MOTION.patch &&
git -c core.whitespace=cr-at-eol apply DCIMPRESS3D_V365_PERFORMANCE_MOTION.patch &&
node --experimental-strip-types --test tests/character-covers.test.mjs tests/performance-v365.test.mjs && npm run build
```

```bash
git add src tests/character-covers.test.mjs tests/performance-v365.test.mjs RELEASE_V365_PERFORMANCE.md &&
git commit -m "perf: Cinema V3.6.5 viewport loading and motion" &&
git push -u origin feature/performance-motion-v365 &&
npx wrangler@4.169.0 pages deploy dist --project-name=3dprintcatalogue --branch=feature/performance-motion-v365
```

Si main todavía no tiene V3.6.4, detenerse y comprobar `git log -5 --oneline`; no forzar el parche. Probar preview antes de main. Abrir Network > Img, recargar sin caché, no mover scroll durante 15 s; comprobar que no hay descargas automáticas por rotación; desplazar verticalmente y usar flechas de universos. Comparar con V3.6.4 en la misma resolución y condiciones. Probar búsqueda, cosplays, favoritos, edición base, galería y visor; comprobar reducción de movimiento. Medir solicitudes, tiempos y transferencias (no equivalen automáticamente a operaciones R2 facturadas).

## Pruebas locales y límites
11 pruebas Node aprobadas (5 portadas y 6 nuevas), comprobación TS dirigida sin errores en módulos modificados. Componente real React SSR/hidratación probado en Chromium con respuestas PNG interceptadas: 12 de 24 inicialmente, 24 después de desplazar; sin errores JS. Comparación SQL en copia local del respaldo: 9 -> 4 llamadas para cuatro casos de cosplays, mismos resultados con IDs de etiqueta normalizados a TEXT en la simulación del comportamiento anterior (Node SQLite liga Number como REAL). No es una medición de latencia o facturación en producción. Astro check/build completo bloqueado por dependencia nativa Rollup para Linux ausente en respaldo Windows. Compilar en equipo del usuario antes de desplegar. El navegador sin View Transitions navega normalmente.

## R2 y limpieza pendiente
El respaldo D1 tiene 1116 portadas comerciales con host r2.dev. Cloudflare no ofrece CDN cache para este host; para reducir GET repetidos entre visitantes conectar un dominio propio al bucket renders-tienda y configurar caché, validar y migrar URLs después de auditar referencias. No se habilita proxy, transformaciones de pago, miniaturas persistentes ni nuevas tablas. No borrar img_load, personajes_imagenes ni tablas studio_* hasta auditar dependencias y tener respaldo verificable. Las imágenes siguen siendo los originales; lazy loading reduce descargas evitables, no el tamaño por imagen ni el almacenamiento.
