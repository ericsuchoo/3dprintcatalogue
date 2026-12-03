# Cinema V3.6.3 — Portadas de personajes

Parche incremental para V3.6.2. El explorador de personajes, cosplays y el buscador recuperan imágenes de `productos.img_producto` por `id_personaje`, exclusivamente si el producto no es sensible y la URL tiene una relación segura en su propia galería y no existen clasificaciones contradictorias. No consulta `personajes_imagenes`, ni lista R2 ni busca nombres de archivo durante una visita. Permite portadas antiguas seguras aunque no se llamen 0main. Las nuevas altas usan la referencia comercial que ya produce Studio. Los caracteres sin portada quedan con un estado legible en el catálogo completo y se excluyen del descubrimiento general. La rotación en el navegador solo ocurre con la tarjeta visible, respeta movimiento reducido y omite imágenes que fallan. Cada portada adicional sí supone una posible petición HTTP a la imagen al mostrarse.

## Instalar en rama de preview

Desde 3dprintcatalogue, con main limpio y V3.6.2 instalado, guarda el archivo DCIMPRESS3D_V363_PORTADAS.patch dentro del repo.

```bash
git switch main && git pull --ff-only origin main && git switch -c feature/character-covers-v363 && git apply --check DCIMPRESS3D_V363_PORTADAS.patch && git apply DCIMPRESS3D_V363_PORTADAS.patch && npm run build
```

Con Node 22.16+, pruebas aisladas: `node --experimental-strip-types --test tests/character-covers.test.mjs`.

```bash
git add src/lib/character-covers.ts src/lib/cosplay-explore.ts src/components/explore/ExploreScreen.astro src/components/home-page/CategoriesMini.tsx src/pages/api/buscar-personajes.ts tests/character-covers.test.mjs sql/auditar-portadas-v363.sql RELEASE_V363_PORTADAS.md && git commit -m "fix: Cinema V3.6.3 portadas por producto" && git push -u origin feature/character-covers-v363 && npx wrangler@4.169.0 pages deploy dist --project-name=3dprintcatalogue --branch=feature/character-covers-v363
```

Validar en el dominio de preview: explorar, todos los personajes, filtros por universo/origen, buscador, cosplays, Thor, Hinata y personajes sin portada. Las portadas de productos marcados como sensibles o sin relación safe se excluyen; corregir incidencias desde Studio, no ampliar permisos. Revisar métricas D1 existentes y opcionalmente `sql/auditar-portadas-v363.sql` (solo lectura). El plan local con índices sobre productos(id_personaje,id_producto), edicion_producto(id_producto) y edicion_imagenes(id_edicion_producto,img_url) usa búsquedas indexadas; revisar equivalentes reales antes de crear cualquier índice. No se ha medido el costo en la D1 remota.

Con preview aprobado, y si el merge es fast-forward, se puede promover a main siguiendo el procedimiento habitual. No borrar `img_load` ni `personajes_imagenes` hasta confirmar todas las referencias de la aplicación y los enlaces antiguos. El parche no hace cambios en D1 ni R2.

Pruebas: 4/4 tests locales de galería, seguridad, filtros y plan SQLite; sintaxis TS/TSX y compilador Astro de ExploreScreen sin errores. No se ejecutó build completo en este entorno (dependencias nativas Windows del respaldo) ni despliegue remoto.
