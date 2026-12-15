# Pedidos desde la mesa

Ejecuta `npm ci` y `npm start` desde la raíz. El [menú público](http://127.0.0.1:8093/) permite consultar la carta. El [panel de personal](http://127.0.0.1:8093/personal.html) usa la clave de `.wicklow-mesas/personal.key` o la indicada en `WICKLOW_STAFF_KEY`.

En **QR de mesas**, abre un enlace para probar una mesa o usa **Imprimir QR**. La prueba incluye las mesas 12 a 17. En **Mesas**, pulsa **Abrir mesa** para iniciar una visita. Cada celular que escanee el QR puede abrir **Habla con Boni**, anotar productos y enviar su propia comanda. **Cocina** y **Runner** agrupan los folios por mesa. Cuando pulsas **Cerrar mesa**, la carta sigue disponible y se bloquean los envíos nuevos. El personal aún puede terminar las comandas recibidas. El mismo QR sirve para la siguiente visita.

Para pedir desde la carta, elige la presentación si el producto ofrece varias y pulsa **Anotar** en su ficha. Boni anota junto al producto y lo toca con la pluma. Un destello viaja hasta el caldero de **Mi pedido** y se convierte en moneda al caer. Los productos de la carta y del chat llegan a la misma libreta. En la conversación, **Ver en la carta** también abre la ficha de la sugerencia de Boni. Revisa y confirma en **Mi pedido**. Boni brinda cuando el servidor confirma la recepción y muestra el folio y el total de la comanda.

## Probar recomendaciones en la mesa 12

1. Abre la mesa 12 desde el panel y entra a la carta desde su QR.
2. Anota **Fish & Chips** desde la carta. Abre **Habla con Boni** y escribe «¿Qué me recomiendas?». Boni propone una bebida. **Otra idea** busca una alternativa que aún no te haya mostrado.
3. Anota la bebida y confirma la comanda de prueba desde **Mi pedido**. Pregunta de nuevo en el mismo celular. Con el plato y la bebida ya recibidos por el servidor, Boni propone un postre.

El contexto combina la libreta y las comandas que este navegador envió y el servidor recibió durante la visita. Se conserva al recargar la pestaña y se reinicia al abrir otra visita. La función no consulta pedidos de otros celulares ni el POS. Si configuras el proveedor de IA como se indica en el [README](../README.md), el modelo aplica el perfil de recomendación del [prompt de Bonifacio](bonifacio-prompt-v1.md) a las opciones filtradas. El chat indica **IA** o **IA local** cuando el modelo eligió la sugerencia, y **Carta** cuando usó los criterios de la carta.

## Configuración del local

- `WICKLOW_PUBLIC_URL` indica el destino de los QR impresos. Para pruebas desde celulares puede apuntar a la IP privada de la computadora cuando `WICKLOW_BIND` permite conexiones desde la red local. Para los QR definitivos usa la URL pública HTTPS de la carta.
- `WICKLOW_TABLES` recibe los números de mesa separados por comas.
- `WICKLOW_DATA` indica la carpeta persistente para la clave de firmado y las comandas. Mantén esa carpeta en el mismo servidor al actualizar la aplicación.
- `PORT` y `WICKLOW_BIND` indican el puerto y la interfaz del servidor.

La prueba registra comandas en un archivo local y usa una clave común para el panel de personal. Para el servicio público se requiere configurar el dominio, el almacenamiento persistente y el listado real de mesas. Un QR fijo identifica la mesa. Cualquiera con una copia del enlace puede usarlo, así que la prueba no verifica presencia física en el local.
