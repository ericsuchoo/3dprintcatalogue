# Reforma Home Search V2

Base: Cosplays V1. No modifica D1 ni R2.

- El buscador `CharacterSearchD1` se reutiliza dentro del hero inicial; conserva API, favoritos, panel flotante y navegación.
- El logo decorativo `logo_dc3` pasa encima del buscador.
- Se retira la renderización de `HomeCta` en la portada, incluido el segundo buscador, favoritos duplicados y botón inferior.
- Se conservan `OriginsBar`, `HomeCategories`, header, Cosplays y el resto de rutas.
- El archivo `Cta.tsx` permanece sin borrarse por seguridad, pero ya no se monta desde Home.

## Aplicación

Extraer en carpeta temporal y copiar los archivos `src/` sobre el proyecto. No extraer el ZIP directamente en la raíz sin comprobar el prefijo de carpeta.

`npm run build` y después commit/push a una rama de Preview.

Verificar buscador con Wolverine, tarjetas, favoritos, hero móvil y carruseles.
