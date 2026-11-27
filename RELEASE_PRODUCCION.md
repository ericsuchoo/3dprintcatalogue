# Performance V2 consolidada
Base: fuente Fase 4.2 + parche Fase 5.1 validado en Preview 269ec898.
Incluye todo src y package.json. Aplicar sobre 3dprintcatalogue-performance, no sobre una rama antigua. Conserva public, configuracion Wrangler/Astro, lockfile y secretos locales. No es un proyecto independiente.
Limpieza: cinco declaraciones sin uso. scopeQuery se conserva porque participa en redirecciones. No se cambia SQL, cache, galerias, diseno ni dependencias de la 5.1. No se ejecutan migraciones. Requiere el indice parcial idx_store_cosplay_character_v4 ya creado.
Pendientes: optimizacion adicional de portada, conteos y etiquetas; auditoria npm y residuos visuales BCMS. No se afirma que esten resueltos.
Validar npm run build y Preview antes de desplegar con --branch main (confirmar que main es la rama de produccion en Pages). No ejecutar npm audit fix --force. Guardar commit y deployment anterior para rollback. El despliegue manual no fusiona ramas Git.
