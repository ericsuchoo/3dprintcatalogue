# DCIMPRESS3D STORE — Reforma Cosplays + reducción de lecturas D1

## Qué hace

- `/explorar`: experiencia general, sin selector Cosplay/Figura visible. Conserva carrusel de universos, franquicias, descubrimiento diario, búsqueda y tarjetas.
- `/cosplays`: experiencia paralela con el mismo diseño. Solo incluye personajes que tienen productos cuyo `productos.tipo_cosplay` contiene texto no vacío. Sus tarjetas y resultados de búsqueda priorizan la portada de un producto Cosplay; cuando aún no hay portada disponible, utilizan la imagen general del personaje para evitar tarjetas vacías.
- Al abrir un personaje desde Cosplays se navega a `/shop?personajeId=<ID>&tipoProducto=cosplay`. Los resultados, filtros, paginación y productos relacionados conservan el ámbito Cosplay.
- Las URLs antiguas `/explorar?tipoProducto=cosplay` redirigen a `/cosplays` conservando los demás filtros.
- El buscador de portada (`/`) ahora consulta bajo demanda (`/api/buscar-personajes`) y recupera favoritos por ID, en vez de cargar todos los personajes e imágenes en cada visita.
- El descubrimiento diario de `/explorar` utiliza una sola llamada D1 para seleccionar sus segmentos, en lugar de una llamada por segmento. El descubrimiento Cosplay rota por productos elegibles y puede completar la selección al inicio de la lista.

## Regla SQL — fuente de verdad

```sql
NULLIF(TRIM(p.tipo_cosplay), '') IS NOT NULL
```

No se crean tablas ni relaciones, no se modifican productos, portadas ni imágenes R2. Las vistas consumen datos existentes en tiempo de petición.

## Rutas de control

1. `/explorar`: búsqueda por nombre y navegación general sin botón antiguo "Filtrar Cosplay".
2. `/cosplays`: universo y franquicias muestran solo personajes con productos Cosplay.
3. `/cosplays?todos=1`: listado completo y paginado de personajes Cosplay.
4. `/cosplays?universoId=<ID>`: filtro por universo dentro de Cosplays.
5. En Cosplays buscar "Wolverine"; debe devolver solo personajes con Cosplay. Al abrir, `/shop?...&tipoProducto=cosplay` solo muestra artículos con dicho campo poblado.
6. Cambiar página, usar filtros y abrir detalles; confirmar que el ámbito Cosplay permanece.
7. `/shop` y `/explorar`: comprobar que siguen mostrando artículos generales. Probar favoritos desde la portada.

## Optimización y medición

Cambio comprobable por inspección del código: `/` ya no realiza la consulta sin límite de todos los personajes. La selección diaria general pasó de 10 o más consultas de selección a una. **Esto reduce llamadas; la reducción real de `rows_read` en producción debe medirse** en Cloudflare (no se ha conectado D1 real en esta entrega).

Consultar en Cloudflare D1 Studio, **solo lectura**:

```sql
SELECT COUNT(*) AS total_cosplays
FROM productos
WHERE NULLIF(TRIM(tipo_cosplay), '') IS NOT NULL;
```

```sql
SELECT COUNT(DISTINCT id_personaje) AS personajes_con_cosplay
FROM productos
WHERE NULLIF(TRIM(tipo_cosplay), '') IS NOT NULL;
```

```sql
PRAGMA index_list('productos');
```

```sql
EXPLAIN QUERY PLAN
SELECT p.id_personaje
FROM personajes p
WHERE EXISTS (
  SELECT 1 FROM productos pr
  WHERE pr.id_personaje = p.id_personaje
    AND NULLIF(TRIM(pr.tipo_cosplay), '') IS NOT NULL
)
ORDER BY p.nombre_personaje
LIMIT 24;
```

Si el plan muestra `SCAN pr` repetidamente para la búsqueda Cosplay, el siguiente **índice parcial es un candidato**, pero NO está aplicado y requiere aprobación tras comprobar índices existentes:

```sql
-- PROPUESTA, NO EJECUTADA:
-- CREATE INDEX IF NOT EXISTS idx_productos_cosplay_personaje
-- ON productos(id_personaje)
-- WHERE NULLIF(TRIM(tipo_cosplay), '') IS NOT NULL;
```

Probado en SQLite aislado: el plan puede cambiar a `SEARCH pr USING INDEX idx_productos_cosplay_personaje (id_personaje=?)`. **No prueba cuánto reducirá `rows_read` en la base real**. No se ejecuta migración alguna con este paquete.

## Instalar y compilar

Se entrega código fuente **sin `node_modules`, `.git`, `.env` ni tokens**. Mantén tu `.env` y bindings D1 en tu copia local. Haz respaldo/commit y copia los archivos sobre el proyecto existente. En tu entorno habitual:

```bash
npm ci
npx astro check
npm run build
```

`npm run build` en este repositorio invoca también BCMS: requiere la configuración propia del proyecto. Despliega con tu procedimiento actual de Cloudflare Pages/Workers después de revisar el cambio.

## Verificación efectuada en esta entrega

- `tsc --noEmit`: correcto.
- `@astrojs/compiler` (parser) en páginas Astro modificadas: correcto.
- SQLite de prueba: búsqueda Cosplay excluye valores `NULL`, vacíos y espacios; paginación de productos y selección diaria de personajes: correcto.
- **Compilación integral de Astro y pruebas visuales en el sitio de producción: pendientes.** El ZIP original incluye dependencias nativas de Windows, no compatibles con el entorno Linux usado aquí, y no hay conexión a tu D1 ni acceso de despliegue. No se afirma que `rows_read` reales hayan disminuido hasta comprobarlo en Cloudflare.
