# Home Search V3 — distribución horizontal

Base: Home Search V2 (rama home-search-v2).

- Escritorio (lg+): título, descripción y botones a la izquierda; panel de búsqueda funcional y logo decorativo a la derecha.
- Móvil/tablet: distribución apilada.
- Se conservan las consultas, búsqueda, carruseles, filtros Cosplay y el panel inferior ya eliminado en V2.
- No requiere cambios D1 ni R2.

## Aplicación

Desde el proyecto local en la rama home-search-v2, crear una rama nueva:

```bash
git switch -c home-search-v3
```

El ZIP contiene una carpeta raíz `3dprintcatalogue/`. Extraer fuera del proyecto o copiar el contenido de esa carpeta sobre la raíz actual, evitando dejar una carpeta duplicada.

```bash
npm run build
git add src/components/home-page/Hero.tsx REFORMA_HOME_SEARCH_V3.md
git commit -m "style: ubicar buscador a la derecha del hero"
git push -u origin home-search-v3
```

Verificar el Preview en escritorio y móvil antes de producción.
