-- Solo lectura. Ejecutar opcionalmente en D1 Studio.
-- Comprobar que existen indices equivalentes; no crear indices duplicados.
SELECT tbl_name,name,sql FROM sqlite_master
WHERE type='index' AND tbl_name IN ('productos','edicion_producto','edicion_imagenes')
ORDER BY tbl_name,name;

-- Ejemplo de personaje propietario ID 7. Buscar SEARCH por id_personaje,
-- id_producto y id_edicion_producto, no SCAN completo de las tablas de imagenes.
EXPLAIN QUERY PLAN SELECT pr.id_producto,pr.img_producto
FROM productos pr
WHERE pr.id_personaje=7 AND pr.contenido_sensible=0 AND pr.img_producto LIKE 'https://%'
AND EXISTS (SELECT 1 FROM edicion_producto ep JOIN edicion_imagenes ei ON ei.id_edicion_producto=ep.id_edicion_producto
 WHERE ep.id_producto=pr.id_producto AND ei.img_url=pr.img_producto AND ei.nivel_contenido='safe')
AND NOT EXISTS (SELECT 1 FROM edicion_producto ep JOIN edicion_imagenes ei ON ei.id_edicion_producto=ep.id_edicion_producto
 WHERE ep.id_producto=pr.id_producto AND ei.img_url=pr.img_producto AND COALESCE(ei.nivel_contenido,'')<>'safe')
ORDER BY pr.id_producto;
