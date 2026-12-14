# Guía de contenidos

Esta guía explica cómo añadir ciclos, módulos y temas a Aula Abierta sin tocar el código
de la aplicación. Todo el contenido vive en la carpeta `content/` y se escribe en Markdown.

## Cómo se organiza el contenido

```text
content/
├─ ciclos/                  # Un JSON por ciclo: cursos y módulos de cada curso
│  └─ dam.json
├─ asignaturas/             # Un directorio por módulo, compartido entre ciclos
│  └─ acceso-a-datos/
│     ├─ asignatura.json
│     └─ temas/
│        ├─ 01-sistemas-de-almacenamiento.md
│        └─ 02-ficheros.md
└─ material/                # Apuntes originales; no se publica
```

La separación es intencionada:

- El **ciclo** (`content/ciclos/*.json`) solo dice qué módulos se imparten y en qué curso.
- El **módulo** (`content/asignaturas/<slug>/`) contiene la información del módulo y sus
  temas, una sola vez.

Así, un módulo compartido entre DAM y DAW se escribe una vez y se referencia desde los dos
ciclos. El nombre del directorio es el **slug** del módulo y debe coincidir exactamente con
el que se escribe en los ciclos.

## Reglas de los identificadores

Los slugs se usan en las URLs, así que deben ser estables y legibles:

- Solo minúsculas, números y guiones: `acceso-a-datos`.
- Sin acentos, espacios ni signos: `bases-de-datos`, no `Bases de Datos`.
- El slug de un tema sale del nombre del archivo, quitando el prefijo numérico:
  `01-sistemas-de-almacenamiento.md` → `/.../sistemas-de-almacenamiento`.
- No cambies el slug de un tema ya publicado si puedes evitarlo: rompe los enlaces
  existentes.

## Añadir un tema

### Opción rápida: generar la plantilla

```bash
npm run content:new -- acceso-a-datos "Transacciones y concurrencia"
```

Crea `content/asignaturas/acceso-a-datos/temas/09-transacciones-y-concurrencia.md` con el
frontmatter y las secciones básicas. A partir de ahí, edita el archivo.

### Opción manual

1. Crea el archivo en `content/asignaturas/<modulo>/temas/`.
2. Empieza el nombre con dos dígitos para controlar el orden: `01-`, `02-`, ...
3. Añade el frontmatter y el contenido.

El tema aparece automáticamente en la web: no hay que registrar nada más ni reiniciar el
servidor de desarrollo.

### Frontmatter

```yaml
---
title: 'Transacciones y concurrencia'
description: 'Bloqueos, niveles de aislamiento y recuperación.'
duracion: '3 h'
resultados: ['RA3']
tags: [jdbc, transacciones]
draft: false
---
```

| Campo         | Obligatorio | Uso                                                       |
| ------------- | ----------- | --------------------------------------------------------- |
| `title`       | Sí          | Título visible en el temario y en la página               |
| `description` | No          | Resumen de una o dos líneas                               |
| `duracion`    | No          | Texto libre: `"3 h"`, `"2 sesiones"`                      |
| `resultados`  | No          | Etiquetas de resultados de aprendizaje                    |
| `tags`        | No          | Etiquetas temáticas                                       |
| `draft`       | No          | Si es `true`, el tema se oculta de la web                 |
| `slug`        | No          | Solo si necesitas una URL distinta del nombre del archivo |

Los campos no reconocidos se consideran un error de validación, para evitar erratas
silenciosas como `titel` o `descripcion_`.

## Añadir un módulo

1. Crea `content/asignaturas/<slug>/asignatura.json`:

   ```json
   {
     "nombre": "Programación",
     "codigo": "0485",
     "descripcion": "Fundamentos de programación en Java.",
     "horas": 256,
     "resultados": [
       "Reconoce la estructura de un programa informático.",
       "Utiliza estructuras de control."
     ]
   }
   ```

   `nombre` es obligatorio; el resto es opcional. `resultados` se muestra como una lista
   de resultados de aprendizaje en la página del módulo.

2. Crea la carpeta `content/asignaturas/<slug>/temas/` y añade al menos un tema.

3. Registra el módulo en el ciclo y curso que corresponda:

   ```json
   {
     "nombre": "Desarrollo de Aplicaciones Multiplataforma",
     "siglas": "DAM",
     "orden": 10,
     "cursos": [
       { "numero": 1, "nombre": "Primer curso", "asignaturas": ["programacion"] },
       { "numero": 2, "nombre": "Segundo curso", "asignaturas": ["acceso-a-datos"] }
     ]
   }
   ```

## Añadir un ciclo

Crea un archivo en `content/ciclos/`, por ejemplo `daw.json`:

```json
{
  "nombre": "Desarrollo de Aplicaciones Web",
  "siglas": "DAW",
  "familia": "Informática y Comunicaciones",
  "descripcion": "Ciclo de grado superior orientado al desarrollo web.",
  "orden": 20,
  "cursos": [
    { "numero": 1, "nombre": "Primer curso", "asignaturas": [] },
    { "numero": 2, "nombre": "Segundo curso", "asignaturas": ["acceso-a-datos"] }
  ]
}
```

`orden` decide la posición en la portada y en la barra lateral. Puedes dejar
`asignaturas` vacío en un curso y rellenarlo más adelante.

## Escribir un tema

### Estructura recomendada

```markdown
## Objetivos

- ...

## Conceptos

...

## Ejemplo

...

::::ejercicio{#ej-1 title="Título del ejercicio"}
Enunciado.

:::solucion
Solución razonada.
:::
::::

## Resumen

- ...
```

Usa `##` como máximo nivel de encabezado dentro de un tema. El título del tema ya lo pone
la página; el índice lateral se construye con los `##` y `###`. Cada encabezado recibe un
ancla automática para enlazar directamente a una sección.

### Código

Los bloques con lenguaje se resaltan y añaden un botón de copiar:

````markdown
```java
try (var conexion = DriverManager.getConnection(url)) {
    // ...
}
```
````

Lenguajes habituales: `java`, `sql`, `bash`, `json`, `xml`, `javascript`, `typescript`,
`html`, `css`, `python`.

### Diagramas Mermaid

````markdown
```mermaid
flowchart LR
  A[Cliente] --> B[API] --> C[(Base de datos)]
```
````

### Fórmulas

Con KaTeX, usando `$...$` en línea o `$$...$$` en bloque:

```markdown
La complejidad es $O(\log n)$.
```

### Tablas y listas de tareas

Se admite GitHub Flavored Markdown: tablas, tachado, listas de tareas y enlaces
automáticos.

## Directivas

Las directivas son bloques delimitados por tres o más dos puntos.

### Notas, avisos y peligros

```markdown
:::nota{title="Punto de partida"}
Texto de la nota.
:::

:::aviso{title="Cuidado"}
Texto del aviso.
:::

:::peligro{title="Nunca hagas esto"}
Texto del peligro.
:::
```

### Ejercicios con solución oculta

La solución aparece difuminada y solo se muestra al pulsar el botón:

````markdown
::::ejercicio{#ej-1 title="Consultar alumnos"}
Escribe una consulta que devuelva los alumnos de segundo curso.

:::solucion

```sql
SELECT nombre FROM alumnos WHERE curso = 2;
```

:::
::::
````

- `#ej-1` es el identificador del ejercicio; permite enlazarlo desde otro punto.
- `title` es opcional, pero ayuda a distinguir ejercicios.
- El contenedor exterior lleva **cuatro** dos puntos y la solución **tres**, porque las
  directivas se pueden anidar y el cierre debe ser inequívoco.

### Regla de anidamiento

Si una directiva contiene otra, la exterior debe abrirse con **más** dos puntos que la
interior:

```text
::::ejercicio      ← exterior: 4
:::solucion        ← interior: 3
:::
::::
```

Puedes omitir el cierre de una directiva si el bloque termina al final del archivo, pero es
más claro cerrarlas siempre. `npm run validate` comprueba que todas las directivas están
cerradas y correctamente anidadas.

## Enlaces, imágenes y descargas

### Enlaces internos

Escribe la ruta tal como aparece en el navegador, sin el dominio:

```markdown
[Ver el tema de ficheros](/dam/2/acceso-a-datos/ficheros)
```

Los enlaces que empiezan por `/` se navegan dentro de la aplicación.

### Imágenes

Guarda las imágenes en `public/`, por ejemplo `public/imagenes/modelo-er.png`, y
referéncialas desde la raíz:

```markdown
![Modelo entidad-relación](/imagenes/modelo-er.png)
```

La aplicación añade automáticamente la ruta base del despliegue, así que funciona igual en
local y en GitHub Pages.

### Descargas

Los archivos con extensión (`pdf`, `zip`, `csv`, ...) se tratan como recursos
descargables. Colócalos en `public/` y enlázalos desde la raíz:

```markdown
[Descargar el enunciado](/descargas/practica-jdbc.pdf)
```

## Validar antes de publicar

```bash
npm run validate
```

Comprueba:

- Que los ciclos y módulos cumplen el esquema (campos obligatorios y tipos).
- Que cada módulo referenciado por un ciclo existe.
- Que los temas tienen `title` y metadatos válidos.
- Que no hay dos temas con el mismo slug dentro de un módulo.
- Que las directivas están cerradas y bien anidadas.

Además, antes de subir cambios:

```bash
npm run typecheck
npm run lint
npm test
npm run build
```

## Borradores y material de origen

- Marca un tema con `draft: true` para ocultarlo sin borrarlo.
- Guarda los apuntes originales en `content/material/<modulo>/`. Esa carpeta no se
  publica; sirve como referencia para convertir los documentos en temas.
- Si un documento se convierte en varios temas, conserva el original o enlázalo desde el
  tema como descarga si quieres que el alumnado lo tenga disponible.

## Buenas prácticas

- Un tema, una idea: si mezcla dos bloques que se imparten en semanas distintas,
  sepáralo.
- Empieza por los objetivos y termina con un resumen; ayuda a repasar.
- Incluye al menos un ejercicio con solución en los temas prácticos.
- Mantén los ejemplos ejecutables y actualizados con la versión que se usa en clase.
- Evita párrafos largos: usa listas, tablas y ejemplos.
- Revisa el resultado en `npm run dev` antes de hacer `push`.
