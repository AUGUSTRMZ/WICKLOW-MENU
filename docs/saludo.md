# Bonifacio · Saludo de bienvenida

Desde la carpeta del proyecto, ejecuta `npm ci` y `npm start`. Abre [la vista de revisión](http://127.0.0.1:8093/?saludo=prueba#comida) para probar el saludo en la carta.

- En la vista de revisión el saludo permanece en pantalla al terminar. «Escuchar» lo reproduce desde el principio con voz. «Ver la carta» lo cierra.
- En el menú normal el saludo se cierra al terminar. El altavoz junto a «La carta» permite repetirlo en cualquier sección, conservando el producto actual.
- Algunos navegadores requieren un toque para activar el audio. Si el dispositivo tiene activado el movimiento reducido, el saludo espera a que pulses el altavoz.
- El video WebM incluye transparencia. Se incluye una alternativa MP4 con la máscara a la derecha para el reproductor integrado. Ese MP4 necesita el código de la página para componer la transparencia. Usa un servidor HTTP al probarlo en Safari.
- El saludo ilustrado dura 5.2 segundos y usa la propuesta aprobada «Rótulo de taberna». Bonifacio conserva el sombrero de hebilla, la bufanda verde, el mandil y la llave. Reutiliza la locución sintetizada localmente con Qwen3-TTS a partir del timbre del video de referencia. Las formas de la boca se ajustaron a partir del espectrograma de esa pista, con transiciones y cierres específicos para los sonidos y las pausas.

Los archivos nuevos del saludo están en assets/boni, js/bonifacio.js y css/bonifacio.css. El menú funciona sin un servicio de IA en ejecución.
