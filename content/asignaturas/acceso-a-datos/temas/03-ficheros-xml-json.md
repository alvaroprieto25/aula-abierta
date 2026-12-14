---
title: Ficheros XML y JSON
description: Estructuras de datos jerárquicas, validación y bibliotecas de procesamiento.
duracion: 6 h
tags: [xml, json, marshalling]
---

## Qué veremos

- La estructura de un documento XML: elementos, atributos, espacios de nombres.
- Validación con DTD y XML Schema.
- Transformaciones con XPath y XSLT.
- El modelo de datos de JSON y su tipado.
- Bibliotecas de Java para leer y generar ambos formatos.

:::nota{title="Tema en preparación"}
Este tema está esbozado y se completará con ejemplos y ejercicios.
:::

## Esquema provisional

1. XML: sintaxis, bien formado frente a válido.
2. DTD y XSD: qué se puede validar y qué no.
3. XPath: seleccionar nodos sin recorrer el árbol a mano.
4. XSLT: transformar XML en HTML u otro XML.
5. JSON: objetos, arrays, valores y ausencia de esquema obligatorio.
6. JSON Schema y validación.
7. DOM, SAX y StAX: memoria frente a velocidad.
8. Ejemplo integrador: catálogo de alumnos en XML y JSON.

## Criterio de elección

| Necesidad | XML | JSON |
| --- | --- | --- |
| Documentos con validación formal | Muy adecuado | Con JSON Schema |
| Intercambio con APIs web | Habitual, pero más verboso | Formato dominante |
| Transformaciones declarativas | XSLT | Requiere código |
| Legibilidad humana | Media | Alta |
