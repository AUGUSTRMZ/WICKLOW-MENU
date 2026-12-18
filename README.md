# Wicklow Irish Pub — Menú digital

Versión base: V34 (12 de diciembre de 2026). La carta se puede consultar como sitio estático. Los pedidos por mesa y el panel de personal usan el servidor de Node.js.

## Inicio rápido

Desde esta carpeta, con Node.js 22 o 24 y npm instalados, ejecuta los siguientes comandos.

```sh
npm ci
npm test
npm run build
npm start
```

Abre [Cheve](http://127.0.0.1:8093/#cervezas) o [Personal](http://127.0.0.1:8093/personal.html). Para detener el servidor pulsa Ctrl+C. La primera ejecución genera los datos locales de mesas. Consulta [la guía de pedidos](docs/mesas.md).

## GitHub

Si el repositorio contiene otra carta en la raíz, integra estos archivos dentro de la carpeta existente `wicklow-menu-v34/`. Evita anidar dos carpetas con ese nombre. Usa una rama nueva y revisa el diff antes de fusionar, especialmente si otro integrante hizo cambios desde que se exportó el ZIP. Conserva las claves y los datos locales fuera de Git.

Si creas un repositorio exclusivo para esta versión, coloca el contenido de esta carpeta en la raíz, incluidos `.gitignore` y `.vercelignore`. No hace falta subir dependencias ni la salida de compilación. El menú anterior y su archivo catalog.json son independientes.

## Estructura

```text
index.html
css/                  Estilos por área; mantener el orden del HTML
js/
  data/               Catálogos y rutas de imágenes
  food-carousel.js    Ruleta vertical de alimentos
  whisky-carousel.js  Carrusel horizontal de whisky
  beer-carousel.js    Ruleta vertical por botella y tarros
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

Los scripts se cargan con `defer` y comparten el ámbito global, manteniendo el orden de inicialización de la V34. No se requiere servidor para leer los catálogos: son archivos JS locales, no solicitudes fetch. Las imágenes de Cheve están optimizadas en WebP con transparencia. Los nombres de archivos están en minúsculas y sin espacios. Las rutas de imágenes en los catálogos son relativas a `index.html`; las rutas de CSS son relativas al archivo de estilos.

## Editar el menú

- Alimentos: `js/data/food.js`. Cada platillo tiene `plate`, `particles`, `cloudLayers`, categoría, descripción, precio y opciones cuando corresponde.
- Whisky: `js/data/whisky.js`. Las posiciones de ingredientes se conservan en `layout`.
- **Cheve** se edita en `js/data/beer.js`. Cada cerveza incluye `variants` con pares de tamaño y precio en pesos. Los tarros usan `prices` en el orden 325 ml y 1 L. El servidor y el navegador leen la misma carta.
- Categorías: `js/data/sections.js`.

Para publicar solo la carta, conserva sus rutas, estilos, scripts y recursos. Para servir la carta con comandas, ejecuta el servidor desde la raíz y consulta [Pedidos desde la mesa](docs/mesas.md). El catálogo editable sigue en `js/data/`.

## Configurar el chat de Bonifacio

Con `npm ci` y `npm start`, el chat recomienda productos de la carta sin descargar un modelo. La carta filtra las opciones con el presupuesto, la categoría, las preferencias y los productos de la libreta. Cuando se configura un modelo, Bonifacio también puede interpretar mensajes, proponer pedidos y responder preguntas. El proveedor recibe el mensaje, contexto de conversación y catálogo. La validación del servidor conserva los identificadores de productos y el control de la comanda. El número de mesa, los tokens QR y las claves del personal no forman parte del prompt.

Variables del proceso de Node.js:

| Variable | Valor |
| --- | --- |
| `BONI_PROVIDER` | `carta` por defecto, `anthropic` para Claude, `ollama` para una instancia propia u `openai-compatible` para una API de Chat Completions que admita salida JSON. |
| `BONI_MODEL` | Nombre exacto del modelo instalado o del modelo publicado por el proveedor. |
| `BONI_API_URL` | URL completa del endpoint. Ollama usa `http://127.0.0.1:11434/api/chat` por defecto. Para una API compatible indica la ruta completa de Chat Completions. |
| `BONI_API_KEY` | Clave opcional del proveedor. Configúrala solo en el servidor y usa una URL HTTPS cuando haya clave. |
| `BONI_TIMEOUT_MS` | Tiempo que espera el chat de 500 a 3000 ms. El valor por defecto es 2500 ms. Si vence o el modelo falla, se usa la primera opción de la carta. |
| `BONI_CHAT_TIMEOUT_MS` | Tiempo máximo para la conversación completa. Usa 9000 ms para la configuración de Claude de prueba. |

En local, `server.cjs` carga el archivo `.env` de esta misma carpeta antes de crear el proveedor.

Para probar con Ollama, elige un modelo que aparezca en `ollama list`. En PowerShell, configura el proceso y arranca el menú:

```powershell
$env:BONI_PROVIDER = 'ollama'
$env:BONI_MODEL = 'nombre-exacto-del-modelo'
npm start
```

Abre **Habla con Boni** y pide una recomendación con varias opciones posibles. El chat indica **IA local** si Ollama eligió el producto o **Carta** si usó la recomendación directa. `GET /api/boni` muestra el modo configurado. Para decidir qué equipo usar, compara el primer turno y los siguientes con el modelo ya cargado, desde uno y varios celulares. Ollama atiende una consulta a la vez y puede terminar de cargar en segundo plano hasta en 20 segundos. Mientras tanto, Bonifacio responde desde la carta.

## V34 en Vercel

1. Usa como **Root Directory** la carpeta donde está este package.json. En el repositorio original es `wicklow-menu-v34`. En un repositorio exclusivo con los archivos en la raíz es `./`. Su `vercel.json` ejecuta `npm run build` y publica la carta y el panel desde `dist-vercel`.
2. Para activar Claude, configura `BONI_PROVIDER=anthropic`, `BONI_MODEL=claude-haiku-5-5`, `BONI_CHAT_TIMEOUT_MS=9000` y `BONI_API_KEY` en las variables de entorno del proyecto, en el entorno correspondiente al despliegue. No subas el archivo `.env` a GitHub. Otros proveedores siguen disponibles. Con `BONI_PROVIDER=carta` el chat usa las recomendaciones de la carta.
3. Para QR y comandas, ejecuta `npm start` en un servidor Node con HTTPS y conserva `WICKLOW_DATA` en almacenamiento persistente. Configura allí `WICKLOW_PUBLIC_URL` con el dominio del menú V34 y `WICKLOW_BACKEND_URL` con el origen HTTPS que recibe las peticiones del proxy. En Vercel, pon ese mismo origen del backend en `WICKLOW_MESAS_URL`. La función reenvía las operaciones de mesa a ese servidor y conserva la validación del QR y la clave del personal. Reutiliza la carpeta de datos si necesitas conservar la firma de los QR existentes.

En local, puedes probar ambas funciones con Vercel CLI. Con el backend Node en el puerto 18093, configura en ese proceso `WICKLOW_PUBLIC_URL=http://127.0.0.1:8312` para generar los QR de prueba. En la terminal de Vercel, configura `WICKLOW_MESAS_URL=http://127.0.0.1:18093` y las variables de Bonifacio. Ejecuta `npm run build` y `npx vercel dev --local --listen 127.0.0.1:8312`. Para escanear desde un celular en la misma red, usa la IP Wi-Fi de la computadora en `WICKLOW_PUBLIC_URL` y haz que Vercel CLI escuche en `0.0.0.0:8312`.

En `/personal.html`, abre la mesa 12 y escanea su QR. En **Habla con Boni**, pide recomendaciones en **Asistente** y observa la etiqueta **IA** o **IA local**. Abre **Opciones** y cambia a **Carta guiada** para escribir una pregunta o usar un atajo y comparar la respuesta **Carta**. Al anotar, Bonifacio escribe junto al producto, se lo lleva y regresa. La moneda cae en el caldero de **Mi pedido** y el oro sube por etapas según las unidades en la libreta. El número junto al caldero indica la cantidad exacta. Puedes confirmar desde **Mi pedido**. Si el proveedor falla, el modo **Asistente** también mostrará **Carta**.

## Verificación

`npm test` revisa las presentaciones de Cheve, identificadores, precios e imágenes. Tras ejecutar `npm run build`, comprueba que se generó `dist-vercel/`. Revisa [el estado del catálogo](docs/pendientes.md).
