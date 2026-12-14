---
title: "Ficheros: acceso secuencial y aleatorio"
description: Lectura y escritura de ficheros con Java, del flujo de bytes al acceso por posición.
duracion: 5 h
tags: [java, ficheros, nio]
---

## Objetivos

- Entender qué es un flujo (*stream*) y cómo se cierra correctamente.
- Leer y escribir ficheros de texto con la API `java.nio.file`.
- Diferenciar acceso secuencial y acceso aleatorio.
- Elegir la estrategia adecuada según el tamaño y el patrón de acceso.

## Del disco al programa

Un **flujo** es una secuencia de datos que se lee o se escribe de forma incremental. No
cargamos el fichero entero en memoria: pedimos trozos y los procesamos.

```mermaid
flowchart LR
  D["Fichero en disco"] --> B["Buffer"] --> A["Aplicación Java"]
  A --> B2["Buffer de escritura"] --> D2["Fichero en disco"]
```

:::peligro{title="Cierra siempre los recursos"}
Un flujo abierto mantiene un descriptor de fichero y puede bloquearlo. Usa
`try-with-resources` para que se cierre incluso si se lanza una excepción.
:::

## Rutas y operaciones básicas

Desde Java 7, `Path` representa una ruta y `Files` agrupa las operaciones habituales.

```java
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;

Path ruta = Path.of("datos", "alumnos.txt");

// Leer todas las líneas (adecuado para ficheros pequeños)
for (String linea : Files.readAllLines(ruta)) {
    System.out.println(linea);
}

// Leer línea a línea sin cargar todo el fichero
try (var lineas = Files.lines(ruta)) {
    lineas.filter(l -> !l.isBlank())
          .forEach(System.out::println);
}
```

| Operación | Método | Cuándo usarlo |
| --- | --- | --- |
| Leer todo | `Files.readString` | Ficheros pequeños |
| Leer por líneas | `Files.lines` | Ficheros de texto grandes |
| Escribir texto | `Files.writeString` | Contenido ya construido |
| Añadir al final | `Files.writeString(..., StandardOpenOption.APPEND)` | Registros de actividad |
| Copiar / mover | `Files.copy`, `Files.move` | Gestión de archivos |

## Acceso secuencial

En el acceso secuencial leemos el fichero desde el principio hasta el final. Es el modelo
natural para procesar líneas o volcar datos.

```java
import java.io.BufferedReader;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;

public static int contarNoVacias(Path ruta) throws IOException {
    int contador = 0;
    try (BufferedReader reader = Files.newBufferedReader(ruta, StandardCharsets.UTF_8)) {
        String linea;
        while ((linea = reader.readLine()) != null) {
            if (!linea.isBlank()) contador++;
        }
    }
    return contador;
}
```

Especificar el **juego de caracteres** evita sorpresas con acentos y símbolos.

## Acceso aleatorio

`RandomAccessFile` permite situarse en cualquier posición con `seek`. Es útil cuando los
registros tienen un tamaño fijo o cuando solo necesitamos una parte del fichero.

```java
import java.io.RandomAccessFile;

try (var fichero = new RandomAccessFile("alumnos.dat", "rw")) {
    fichero.seek(0);                 // ir al inicio
    fichero.writeUTF("Ana");         // registro 0
    fichero.seek(64);                // ir al registro 1 (64 bytes después)
    fichero.writeUTF("Luis");
}
```

Un fichero de registros de tamaño fijo se puede indexar:

```text
posición = número_de_registro × tamaño_del_registro
```

Si los registros tienen tamaño variable, el acceso aleatorio exige un índice auxiliar que
guarde la posición de cada uno.

## ¿Secuencial o aleatorio?

| Criterio | Secuencial | Aleatorio |
| --- | --- | --- |
| Patrón de lectura | Todo el fichero | Registros concretos |
| Tamaño de registro | Variable | Fijo (o con índice) |
| Ejemplos | Logs, CSV, exportaciones | Ficheros binarios, bases de datos embebidas |
| Complejidad | Baja | Media |

::::ejercicio{#ej-2 title="Leer la última línea sin recorrer el fichero"}
Implementa un método `ultimaLinea(Path ruta)` que devuelva la última línea de un fichero
de texto sin leerlo entero. Debe funcionar con ficheros de varios gigabytes.

*Pista:* abre el fichero en modo lectura, colócate al final y retrocede byte a byte.

:::solucion
```java
import java.io.IOException;
import java.io.RandomAccessFile;
import java.nio.file.Path;

public static String ultimaLinea(Path ruta) throws IOException {
    try (var fichero = new RandomAccessFile(ruta.toFile(), "r")) {
        long posicion = fichero.length() - 1;
        if (posicion < 0) return "";

        // Si el fichero termina en salto de línea, empezamos antes.
        fichero.seek(posicion);
        if (fichero.read() == '\n') posicion--;

        var texto = new StringBuilder();
        while (posicion >= 0) {
            fichero.seek(posicion);
            char caracter = (char) fichero.read();
            if (caracter == '\n') break;
            texto.append(caracter);
            posicion--;
        }
        return texto.reverse().toString();
    }
}
```

**Matiz importante:** este código funciona con texto ASCII o ISO-8859-1. En UTF-8, un
carácter puede ocupar varios bytes y retroceder byte a byte puede partir un carácter. Una
solución robusta leería bloques de bytes y buscaría el último `\n` antes de decodificar.
:::
::::

## Resumen

- Un flujo procesa datos de forma incremental; ciérralo con `try-with-resources`.
- `Files` cubre la mayoría de operaciones de alto nivel.
- El acceso secuencial es simple y eficiente para procesar todo el contenido.
- El acceso aleatorio brilla con registros de tamaño fijo o con índices.
- El juego de caracteres forma parte del contrato del fichero.
