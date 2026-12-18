# Bonifacio · Palabras clave del menú

Boni reconoce un producto por su nombre oficial (con plural automático) y por las palabras de su campo `claves`. Se agregan en el catálogo, junto al producto:

| Archivo | Productos |
| --- | --- |
| `js/data/food.js` | Comida, pizzas, postres |
| `js/data/beer.js` | Cervezas y tarros |
| `js/data/whisky.js` | Whisky |

```js
{
  "name": "Hamburguesa envuelta en tocino",
  "claves": ["hamburguesa con tocino", "hamburguesa envuelta", "burger con tocino"],
  ...
}
```

Reglas:

- Escribe la clave en singular, sin cantidad: Boni ya entiende «dos hamburguesas con tocino». El plural se arma solo hasta la primera palabra de unión (de, en, con…).
- Mayúsculas y acentos no importan para reconocerla. Sí se muestran tal cual cuando Boni pregunta («¿Qué tipo de XX quieres?»). La primera clave del producto es el nombre corto que usa Boni al preguntar.
- Si varios productos comparten una clave, Boni pregunta cuál: `"claves": ["XX"]` en XX Lager y en XX Ámbar.
- El nombre oficial siempre gana: una clave solo se usa cuando el texto no es un nombre exacto de la carta.
- Evita claves genéricas como «cerveza» o «whisky»: con «quiero una cerveza» Boni recomienda en vez de anotar.

Después de editar, ejecuta `npm test` y prueba la frase en **Habla con Boni**. Las claves también ayudan al modelo: el servidor le pasa el producto que encontró por clave.

Sinónimos de grupo que no son de un solo producto (por ejemplo «hamburguesa» o «bohemia») siguen en `orderFamilies` y `orderAliases` dentro de `js/boni-carta.js`.
