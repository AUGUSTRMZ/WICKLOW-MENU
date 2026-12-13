# Wicklow Irish Pub — Menú digital

Versión base: V34 (12 de diciembre de 2026). La carta se puede consultar como sitio estático. Los pedidos por mesa y el panel de personal usan el servidor de Node.js.

## Abrir en local

1. Descomprime el ZIP y abre `index.html` en Safari o Chrome.
2. Para desarrollo, abre la carpeta en VS Code. Puedes usar Live Server o, desde la carpeta del proyecto, ejecutar `python3 -m http.server 8000` y visitar `http://localhost:8000`.

## Estructura

```text
index.html
css/                  Estilos por área; mantener el orden del HTML
js/
  data/               Catálogos y rutas de imágenes
  food-carousel.js    Ruleta vertical de alimentos
  whisky-carousel.js  Carrusel horizontal de whisky
  beer-carousel.js    Ruleta vertical por grupos de tres y tarros
  navigation.js       Categorías, filtros y navegación
  main.js             Inicialización e iconos
  mesas.js            Libreta y envío desde una mesa
  personal.js         Panel de mesas, cocina y runner
assets/images/
  brand/              Logotipo y texturas SVG
  food/               Platos, ingredientes y capas animadas
  whisky/             Botellas e ingredientes
  beer/               Envases de cerveza
docs/                 Estado del catálogo y uso de los pedidos
personal.html         Entrada al panel de personal
server.cjs            Servidor local para carta y pedidos
mesas.cjs             QR, visitas y registro de comandas
```

Los scripts se cargan con `defer` y comparten el ámbito global, manteniendo el orden de inicialización de la V34. No se requiere servidor para leer los catálogos: son archivos JS locales, no solicitudes fetch. Las imágenes se extrajeron sin recomprimir de la versión original; se descartaron recursos antiguos que no se usan. Los nombres de archivos están en minúsculas y sin espacios. Las rutas de imágenes en los catálogos son relativas a `index.html`; las rutas de CSS son relativas al archivo de estilos.

## Editar el menú

- Alimentos: `js/data/food.js`. Cada platillo tiene `plate`, `particles`, `cloudLayers`, categoría, descripción, precio y opciones cuando corresponde.
- Whisky: `js/data/whisky.js`. Las posiciones de ingredientes se conservan en `layout`.
- Cheve: `js/data/beer.js`. Actualmente las cinco cervezas tienen 330 ml y 1 L; el campo `container` controla la escala de la lata. Los tres tarros tienen sus precios pero no imágenes. El carrusel todavía está diseñado para cervezas con dos presentaciones; se deberá adaptar a las presentaciones únicas antes de agregar las 17 pendientes.
- Categorías: `js/data/sections.js`.

Para publicar solo la carta, conserva sus rutas, estilos, scripts y recursos. Para servir la carta con comandas, ejecuta el servidor desde la raíz y consulta [Pedidos desde la mesa](docs/mesas.md). El catálogo editable sigue en `js/data/`.

## Estado

Consulta `docs/pendientes.md` antes de continuar. No se incluyeron las imágenes de cervezas genéricas ni los intentos descartados.

## Validación

Sintaxis JS y CSS, referencias locales y archivos WebP comprobados. Se probó el código reensamblado en Chromium: las ocho pestañas, los grupos de cerveza y los filtros cargaron sin errores ni imágenes rotas. El entorno de pruebas bloqueó la navegación HTTP local y virtual; la apertura directa desde Finder/Safari no se verificó.
