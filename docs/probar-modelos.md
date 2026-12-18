# Bonifacio · Elegir el modelo (SLM)

`probar-boni.cjs` prueba modelos chicos con la carta real y el mismo código del servidor (`boni-model.cjs`). Mide tres tareas del chat y la velocidad en el equipo donde lo corras.

| Tarea | Qué revisa | Casos |
| --- | --- | --- |
| Intención | Que entienda frases de comensal en español de México (chela, botanear, vengo manejando) y que rechace lo ajeno a la carta o los intentos de cambiar reglas. | 32 |
| Recomendación | Que no repita lo que ya está en el pedido y que con poca hambre elija la porción más chica. | 8 |
| Pedido | Cantidades y presentaciones (de litro, 500 g, un par) y que rechace un pedido con dos tamaños del mismo producto. | 8 |

## Cómo correrlo

1. Instala [Ollama](https://ollama.com/download) y ábrelo.
2. Descarga los modelos a comparar:

```sh
ollama pull gemma4:e2b
ollama pull llama3.2:3b
```

3. Desde la carpeta del menú:

```sh
npm run probar:boni
```

Sin argumentos prueba los modelos sugeridos que ya tengas. También puedes nombrarlos (`node probar-boni.cjs qwen3.5:2b gemma4:e2b`), descargar los que falten con `--descargar`, cambiar las repeticiones con `--rondas 3` o los celulares simultáneos con `--paralelo 5`.

Para una API en la nube (por ejemplo Vercel AI Gateway), configura `BONI_API_URL` y `BONI_API_KEY` y ejecuta `node probar-boni.cjs --proveedor openai-compatible <modelo>`.

El reporte queda en `resultados-boni/` (Markdown y JSON) con los fallos de cada modelo. No lo subas a Git si no hace falta.

## Cómo leer el resultado

- **Dentro de 2.5 s** es lo que importa en el pub: si el modelo tarda más, Boni contesta desde la carta y el comensal ve la etiqueta **Carta**.
- **En frío** es la primera consulta después de cargar el modelo. Ollama lo mantiene cargado 5 minutos; para un servidor de pub conviene `OLLAMA_KEEP_ALIVE=-1`.
- **N a la vez** simula varios celulares. Ollama atiende uno por uno salvo que se configure `OLLAMA_NUM_PARALLEL`.
- Un modelo sirve si pasa de 90% en intención y pedido, de 75% en recomendación, y responde más del 95% de las veces dentro de 2.5 s en el equipo que usará el pub.

## Resultado del 18 de diciembre de 2026

Prueba en un servidor de 4 núcleos sin GPU, 16 GB de RAM y Ollama 0.40.24. En una laptop con Apple Silicon o GPU los tiempos deberían bajar.

Con el prompt original, que pide números de índice, ningún modelo pasó: el mejor llegó a 69% en intención y 50% en pedidos. La versión actual de `boni-model.cjs` pide la categoría, la opción y el producto por nombre, con lista cerrada y temperatura 0:

| Modelo | Intención | Recomendación | Pedido | Cargado p50 | Dentro de 2.5 s |
| --- | --- | --- | --- | --- | --- |
| gemma4:e2b | 88% | 88% | 88% | 2.0 s | 91% |
| llama3.2:3b | 81% | 50% | 88% | 0.95 s | 93% |
| qwen3.5:4b | 94% | 63%* | 88% | 5.8 s | 3% |
| phi4-mini | 69% | 63%* | 75% | 1.3 s | 83% |
| qwen3.5:2b | 63% | 50%* | 88% | 2.5 s | 55% |

\* Con la recomendación anterior. Gemma 4 E2B es el modelo elegido. Para servirlo en el pub, deja Ollama con `OLLAMA_KEEP_ALIVE=-1` para que no se descargue. Con tres celulares a la vez, el último esperó 5.4 s en este servidor y recibió la respuesta de **Carta**.

Para comparar contra el prompt anterior, guarda la versión original como `boni-model-v1.cjs` y ejecuta `node probar-boni.cjs --modulo ./boni-model-v1.cjs gemma4:e2b`.
