# FS-Overview · Mapa de flujo E2E (Ben & Frank)

Página interactiva que muestra el flujo de punta a punta del negocio: cada paso con sus sistemas,
roles y personas, los puntos de dolor que lo frenan y las iniciativas que los resuelven.

Vistas: **Portada**, **El flujo** (con panel de detalle), **Tablero de iniciativas** y **Mapa de calor de ingresos**.
Cada paso, dolor o iniciativa tiene enlace directo (`#/flujo/paso/s4`, `#/flujo/dolor/p4`, `#/tablero/iniciativa/i2`).

Stack: React 18 + TypeScript + Vite, animaciones con [Motion](https://motion.dev) (respeta `prefers-reduced-motion`).

## Desarrollo

```bash
npm install
npm run dev      # servidor local
npm run build    # typecheck + build a dist/
```

## Presentación (solo lectura)

Marca iniciativas con **En la presentación** (en el tablero o en su detalle) y pulsa **▶ Presentar**. Se abre una
presentación a pantalla completa, sin ningún control de edición: portada con resumen, flujo con los pasos resaltados,
mapa de calor y una diapositiva por iniciativa. Navega con ← → (también Inicio/Fin), **Esc** sale.

La selección viaja en la URL (`#/presentar/0?i=i2,i4,i7`); **Copiar enlace** genera un enlace que abre exactamente esa
presentación. Quien lo abre ve los datos publicados en `src/data/flow.json`, así que exporta y haz commit de tus
ediciones antes de compartirlo.

## Publicación (GitHub Pages)

El workflow `.github/workflows/pages.yml` compila y publica en cada push a `main` o a la rama de desarrollo.
Requiere Settings → Pages → *Build and deployment* → Source: **GitHub Actions**.

## Edición

Todo se edita en la propia página: pasos (nombre, descripción, sistemas, roles, personas, orden), puntos de dolor
(severidad, ingreso, fechas), iniciativas (estado, responsable, impacto, KPIs con gráfica, dolores vinculados) y estados del
tablero con ← →. Los cambios se guardan en `localStorage` de **este navegador**; para llevarlos al repo usa
**Exportar JSON**, reemplaza `src/data/flow.json` y haz commit. **Importar JSON** carga un archivo y **Restablecer**
descarta los cambios locales.

## Datos

La fuente de verdad versionada es [`src/data/flow.json`](src/data/flow.json), versionado en el repo.
Los datos actuales son **de demostración** (`"mock": true`). Para usar datos reales, reemplaza el JSON
respetando el modelo de [`src/data/types.ts`](src/data/types.ts) y pon `"mock": false`.

Convenciones: importes en MXN por año (números), meses en `YYYY-MM`, severidad `high|medium|low`,
estado `idea|discovery|in_progress|launched`.

## Integraciones futuras (Redash, MCP de datos)

La UI solo depende de la interfaz `DataSource` en [`src/data/source.ts`](src/data/source.ts).
Para conectar otra fuente, implementa `load(): Promise<FlowData>` (p. ej. un `RedashDataSource` que consulte
un query y mapee las filas a `FlowData`) y asígnala a `activeSource`. No hay que tocar las vistas.
