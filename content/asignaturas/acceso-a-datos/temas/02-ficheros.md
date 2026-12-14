---
title: "Ficheros: acceso secuencial y aleatorio"
description: Lectura y escritura de ficheros con Java, del flujo de bytes al acceso por posición.
duracion: 5 h
tags: [java, ficheros, nio]
---

## Objetivos

- Gestionar ficheros y directorios con `Path` y `Files`.
- Entender qué es un flujo (*stream*) y cómo se cierra correctamente.
- Distinguir flujos de bytes y de caracteres, y el papel de la codificación y del búfer.
- Leer y escribir ficheros de texto, binarios y de objetos serializados.
- Diferenciar acceso secuencial y acceso aleatorio, y elegir la estrategia adecuada.
- Convertir información entre formatos de fichero.
- Prever y gestionar las excepciones de entrada/salida, y probar el código.

:::nota{title="Relación con el currículo"}
Este tema trabaja el primer resultado de aprendizaje del módulo: desarrollar aplicaciones que
gestionan información almacenada en ficheros. Requiere Java 17 o superior (recomendado 21).
:::

## Conceptos básicos

Un **fichero** es una secuencia de bytes con nombre, guardada en un dispositivo de
almacenamiento. El significado de esos bytes lo decide el programa que los interpreta.

| Clasificación | Tipos | Ejemplos |
| --- | --- | --- |
| Por contenido | De texto / binarios | `.txt`, `.csv`, `.json` / `.jpg`, `.dat`, `.class` |
| Por acceso | Secuencial / aleatorio | Un log / un fichero de registros fijos |

Operaciones habituales: **abrir**, **leer**, **escribir**, **posicionarse** y **cerrar**.

## Rutas y operaciones básicas

Desde Java 7, `Path` representa una ruta y `Files` agrupa las operaciones. La antigua clase
`java.io.File` sigue apareciendo en código heredado, pero informa peor de los errores
(muchos métodos solo devuelven `false`). Se convierten con `file.toPath()` y `path.toFile()`.

```java
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;

public class Rutas {
    public static void main(String[] args) throws IOException {
        Path carpeta = Path.of("datos");               // ruta relativa
        Path ruta = carpeta.resolve("alumnos.txt");    // datos/alumnos.txt

        System.out.println(ruta.getFileName());        // alumnos.txt
        System.out.println(ruta.getParent());          // datos
        System.out.println(ruta.toAbsolutePath());

        Files.createDirectories(carpeta);              // no falla si ya existe
        if (Files.notExists(ruta)) {
            Files.createFile(ruta);
        }
        System.out.println(Files.isRegularFile(ruta));
        System.out.println(Files.size(ruta) + " bytes");
        System.out.println(Files.getLastModifiedTime(ruta));

        Path copia = carpeta.resolve("alumnos.bak");
        Files.copy(ruta, copia, StandardCopyOption.REPLACE_EXISTING);
        Files.move(copia, carpeta.resolve("alumnos.old"), StandardCopyOption.REPLACE_EXISTING);
        Files.deleteIfExists(carpeta.resolve("alumnos.old"));
    }
}
```

:::aviso{title="Rutas portables"}
No escribas separadores a mano (`"datos\\alumnos.txt"`). Usa `Path.of("datos", "alumnos.txt")`.
Las rutas relativas parten del directorio de trabajo (`System.getProperty("user.dir")`), que
en NetBeans o con Maven suele ser la raíz del proyecto.
:::

### Recorrer directorios

```java
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.stream.Stream;

public class Recorrido {
    public static void main(String[] args) throws IOException {
        Path raiz = Path.of(".");

        try (Stream<Path> hijos = Files.list(raiz)) {          // solo un nivel
            hijos.forEach(System.out::println);
        }

        try (Stream<Path> arbol = Files.walk(raiz)) {          // recursivo
            arbol.filter(p -> p.toString().endsWith(".java"))
                 .forEach(System.out::println);
        }
    }
}
```

`Files.delete` solo borra directorios **vacíos**. Para borrar un árbol hay que recorrerlo en
orden inverso (primero los hijos).

## Flujos de entrada y salida

Un **flujo** es una secuencia de datos que se lee o se escribe de forma incremental. No
cargamos el fichero entero en memoria: pedimos trozos y los procesamos.

```mermaid
flowchart LR
  D["Fichero en disco"] --> B["Búfer de lectura"] --> A["Aplicación Java"]
  A --> B2["Búfer de escritura"] --> D2["Fichero en disco"]
```

| Familia | Clases base | Unidad | Para qué |
| --- | --- | --- | --- |
| Bytes | `InputStream`, `OutputStream` | `byte` | Imágenes, audio, formatos binarios |
| Caracteres | `Reader`, `Writer` | `char` | Texto |

Las clases se **componen**: cada envoltorio añade una capacidad.

```mermaid
flowchart LR
  F["FileInputStream<br/>bytes del disco"] --> I["InputStreamReader<br/>bytes a caracteres"] --> BR["BufferedReader<br/>búfer y líneas"]
```

| Envoltorio | Aporta |
| --- | --- |
| `BufferedInputStream`, `BufferedReader` | Búfer: menos accesos al disco |
| `InputStreamReader`, `OutputStreamWriter` | Conversión con un juego de caracteres |
| `DataInputStream`, `DataOutputStream` | Lectura y escritura de tipos primitivos |
| `ObjectInputStream`, `ObjectOutputStream` | Serialización de objetos |
| `PrintWriter` | `println` y `printf` |

:::peligro{title="Cierra siempre los recursos"}
Un flujo abierto mantiene un descriptor de fichero, puede bloquearlo y los datos del búfer
pueden no llegar a disco. Usa `try-with-resources`: cierra los recursos en orden inverso al de
apertura, incluso si se lanza una excepción.
:::

### Copiar bytes con un búfer

```java
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.file.Files;
import java.nio.file.Path;

public class Copiador {
    public static void copiar(Path origen, Path destino) throws IOException {
        try (InputStream entrada = Files.newInputStream(origen);
             OutputStream salida = Files.newOutputStream(destino)) {
            byte[] bufer = new byte[8192];
            int leidos;
            while ((leidos = entrada.read(bufer)) != -1) {
                salida.write(bufer, 0, leidos);   // solo los bytes leídos
            }
        }
    }
}
```

En código real basta con `Files.copy`; el ejemplo muestra lo que ocurre por debajo. El mismo
bucle puede sustituirse por `entrada.transferTo(salida)`.

## Codificación de caracteres

Un **juego de caracteres** define qué bytes representan cada carácter.

| Codificación | Bytes por carácter | Observaciones |
| --- | --- | --- |
| US-ASCII | 1 | Sin tildes ni `ñ` |
| ISO-8859-1 | 1 | Europa occidental, sin `€` |
| UTF-8 | 1 a 4 | Estándar actual; compatible con ASCII |
| UTF-16 | 2 o 4 | La que usa `char` en Java |

`"año"` ocupa 4 bytes en UTF-8 (la `ñ` usa 2) y 3 en ISO-8859-1. Leer un fichero con una
codificación distinta de la usada al escribirlo produce textos como `aÃ±o`.

Desde Java 18, UTF-8 es la codificación por defecto; aun así, **indícala siempre**: hace el
código independiente de la versión y documenta el formato.

## Ficheros de texto

| Operación | Método | Cuándo usarlo |
| --- | --- | --- |
| Leer todo | `Files.readString` | Ficheros pequeños |
| Leer todas las líneas | `Files.readAllLines` | Ficheros pequeños |
| Leer por líneas | `Files.lines`, `Files.newBufferedReader` | Ficheros grandes |
| Escribir texto | `Files.writeString`, `Files.write` | Contenido ya construido |
| Escribir poco a poco | `Files.newBufferedWriter` | Mucho contenido |
| Añadir al final | opción `StandardOpenOption.APPEND` | Registros de actividad |

```java
import java.io.BufferedWriter;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardOpenOption;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Stream;

public class Texto {
    public static void main(String[] args) throws IOException {
        Path ruta = Path.of("alumnos.txt");

        // Crear o sobrescribir
        Files.write(ruta, List.of("Ana", "Luis", "", "Íñigo"), StandardCharsets.UTF_8);

        // Leer todo
        for (String linea : Files.readAllLines(ruta, StandardCharsets.UTF_8)) {
            System.out.println(linea);
        }

        // Leer línea a línea sin cargar todo el fichero
        try (Stream<String> lineas = Files.lines(ruta, StandardCharsets.UTF_8)) {
            lineas.filter(l -> !l.isBlank())
                  .forEach(System.out::println);
        }

        // Escribir con búfer
        try (BufferedWriter out = Files.newBufferedWriter(ruta, StandardCharsets.UTF_8,
                StandardOpenOption.APPEND)) {
            out.write("Marta");
            out.newLine();
        }

        // Registro de actividad
        Files.writeString(Path.of("actividad.log"),
                LocalDateTime.now() + " alta de Marta" + System.lineSeparator(),
                StandardOpenOption.CREATE, StandardOpenOption.APPEND);
    }
}
```

| `StandardOpenOption` | Efecto |
| --- | --- |
| `CREATE` | Crea el fichero si no existe |
| `CREATE_NEW` | Crea y falla si ya existe |
| `APPEND` | Escribe al final |
| `TRUNCATE_EXISTING` | Vacía el contenido al abrir |

## Ficheros CSV

CSV guarda una fila por línea con campos separados por coma o punto y coma.

```java
import java.io.BufferedReader;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.List;

public class AlumnosCsv {
    public record Alumno(int id, String nombre, double nota) { }

    public static List<Alumno> leer(Path ruta) throws IOException {
        List<Alumno> alumnos = new ArrayList<>();
        try (BufferedReader in = Files.newBufferedReader(ruta, StandardCharsets.UTF_8)) {
            in.readLine();                       // saltar la cabecera
            String linea;
            int numero = 1;
            while ((linea = in.readLine()) != null) {
                numero++;
                if (linea.isBlank()) continue;
                String[] campos = linea.split(";", -1);
                if (campos.length != 3) {
                    throw new IOException("Línea " + numero + " mal formada: " + linea);
                }
                alumnos.add(new Alumno(Integer.parseInt(campos[0].trim()),
                        campos[1].trim(), Double.parseDouble(campos[2].trim())));
            }
        }
        return alumnos;
    }
}
```

`split` basta para CSV sencillos. Si los campos pueden contener el separador, comillas o
saltos de línea, usa una biblioteca (Apache Commons CSV, OpenCSV).

## Ficheros binarios de datos primitivos

`DataOutputStream` escribe cada tipo con un tamaño fijo y portable.

| Tipo | Método | Bytes |
| --- | --- | --- |
| `boolean` | `writeBoolean` | 1 |
| `int` | `writeInt` | 4 |
| `long` | `writeLong` | 8 |
| `double` | `writeDouble` | 8 |
| `char` | `writeChar` | 2 |
| `String` | `writeUTF` | 2 de longitud + contenido |

```java
import java.io.DataInputStream;
import java.io.DataOutputStream;
import java.io.EOFException;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;

public class Notas {
    public static void main(String[] args) throws IOException {
        Path ruta = Path.of("notas.bin");

        try (var out = new DataOutputStream(Files.newOutputStream(ruta))) {
            out.writeInt(1);
            out.writeUTF("Ana");
            out.writeDouble(8.5);
        }

        try (var in = new DataInputStream(Files.newInputStream(ruta))) {
            while (true) {
                // Se lee en el MISMO orden en que se escribió
                System.out.println(in.readInt() + " " + in.readUTF() + " " + in.readDouble());
            }
        } catch (EOFException fin) {
            // Fin del fichero
        }
    }
}
```

## Serialización de objetos

La **serialización** convierte un objeto (y los que referencia) en bytes. La clase debe
implementar la interfaz marcadora `Serializable`.

```java
import java.io.IOException;
import java.io.ObjectInputStream;
import java.io.ObjectOutputStream;
import java.io.Serial;
import java.io.Serializable;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.List;

public class Serializacion {

    public static class Alumno implements Serializable {
        @Serial
        private static final long serialVersionUID = 1L;

        private final int id;
        private final String nombre;
        private transient String sesion;   // transient: no se guarda

        public Alumno(int id, String nombre) {
            this.id = id;
            this.nombre = nombre;
        }

        @Override
        public String toString() {
            return id + " " + nombre + " " + sesion;
        }
    }

    public static void guardar(Path ruta, List<Alumno> alumnos) throws IOException {
        try (var out = new ObjectOutputStream(Files.newOutputStream(ruta))) {
            out.writeObject(new ArrayList<>(alumnos));
        }
    }

    @SuppressWarnings("unchecked")
    public static List<Alumno> cargar(Path ruta) throws IOException, ClassNotFoundException {
        try (var in = new ObjectInputStream(Files.newInputStream(ruta))) {
            return (List<Alumno>) in.readObject();
        }
    }
}
```

- `serialVersionUID` identifica la versión de la clase. Si no coincide al leer, se lanza
  `InvalidClassException`.
- Los atributos `static` y `transient` no se serializan.
- Guardar **una lista completa** evita el problema de añadir objetos a un fichero existente:
  cada `ObjectOutputStream` nuevo escribe una cabecera que rompe la lectura posterior.

:::peligro{title="No deserialices datos no fiables"}
Deserializar un fichero manipulado puede llegar a ejecutar código. Para intercambiar datos con
terceros usa JSON o XML (tema 3). Si no hay alternativa, limita las clases admitidas con
`ObjectInputFilter`.
:::

## Acceso secuencial

En el acceso secuencial leemos el fichero desde el principio hasta el final. Es el modelo
natural para procesar líneas o volcar datos.

```java
import java.io.BufferedReader;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;

public class Contador {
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
}
```

Modificar o borrar un dato en un fichero secuencial obliga a **reescribirlo**: se lee el
original, se escribe un temporal con los cambios y se reemplaza.

```java
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;

public class Borrador {
    public static void borrarLineas(Path ruta, String texto) throws IOException {
        Path temporal = Files.createTempFile(ruta.toAbsolutePath().getParent(), "tmp", ".txt");
        try (var in = Files.newBufferedReader(ruta, StandardCharsets.UTF_8);
             var out = Files.newBufferedWriter(temporal, StandardCharsets.UTF_8)) {
            String linea;
            while ((linea = in.readLine()) != null) {
                if (!linea.contains(texto)) {
                    out.write(linea);
                    out.newLine();
                }
            }
        }
        Files.move(temporal, ruta, StandardCopyOption.REPLACE_EXISTING);
    }
}
```

Este patrón también protege los datos: si el programa falla a mitad, el original sigue intacto.

## Acceso aleatorio

`RandomAccessFile` permite situarse en cualquier posición con `seek`.

| Método | Función |
| --- | --- |
| `seek(long)` | Mover el puntero a una posición en bytes |
| `getFilePointer()` | Posición actual |
| `length()` | Tamaño del fichero |
| `skipBytes(int)` | Avanzar |
| `setLength(long)` | Truncar o ampliar |

Modos de apertura: `"r"` (lectura), `"rw"` (lectura y escritura), `"rws"` y `"rwd"` (además,
escritura síncrona en disco).

Un fichero de registros de tamaño fijo se puede indexar:

```text
posición = número_de_registro × tamaño_del_registro      (empezando en 0)
```

### Ejemplo completo: CRUD sobre registros fijos

Cada registro ocupa exactamente **53 bytes**:

| Campo | Tipo | Bytes |
| --- | --- | --- |
| activo | `boolean` | 1 |
| id | `int` | 4 |
| nombre | 20 `char` | 40 |
| nota | `double` | 8 |

```java
import java.io.IOException;
import java.io.RandomAccessFile;
import java.nio.file.Path;

public class FicheroAlumnos implements AutoCloseable {
    private static final int LONG_NOMBRE = 20;
    private static final int TAM = 1 + 4 + LONG_NOMBRE * 2 + 8;   // 53 bytes

    private final RandomAccessFile fichero;

    public record Alumno(int id, String nombre, double nota) { }

    public FicheroAlumnos(Path ruta) throws IOException {
        fichero = new RandomAccessFile(ruta.toFile(), "rw");
    }

    public long numeroRegistros() throws IOException {
        return fichero.length() / TAM;
    }

    /** El alumno con identificador id se guarda en el registro id - 1. */
    public void guardar(Alumno a) throws IOException {
        fichero.seek(posicion(a.id()));
        fichero.writeBoolean(true);
        fichero.writeInt(a.id());
        var nombre = new StringBuilder(a.nombre());
        nombre.setLength(LONG_NOMBRE);              // recorta o rellena con '\0'
        fichero.writeChars(nombre.toString());
        fichero.writeDouble(a.nota());
    }

    /** Devuelve null si no existe o está borrado. */
    public Alumno buscar(int id) throws IOException {
        if (id < 1 || id > numeroRegistros()) return null;
        fichero.seek(posicion(id));
        if (!fichero.readBoolean()) return null;
        int leido = fichero.readInt();
        var nombre = new StringBuilder();
        for (int i = 0; i < LONG_NOMBRE; i++) {
            char c = fichero.readChar();
            if (c != '\0') nombre.append(c);
        }
        return new Alumno(leido, nombre.toString(), fichero.readDouble());
    }

    /** Borrado lógico: solo cambia la marca. */
    public boolean borrar(int id) throws IOException {
        if (buscar(id) == null) return false;
        fichero.seek(posicion(id));
        fichero.writeBoolean(false);
        return true;
    }

    private long posicion(int id) {
        return (long) (id - 1) * TAM;
    }

    @Override
    public void close() throws IOException {
        fichero.close();
    }

    public static void main(String[] args) throws IOException {
        try (var f = new FicheroAlumnos(Path.of("alumnos.dat"))) {
            f.guardar(new Alumno(1, "Ana", 8.5));
            f.guardar(new Alumno(3, "Luis", 6.0));
            System.out.println(f.buscar(3));
            System.out.println(f.buscar(2));    // null: hueco sin usar
            f.borrar(1);
            System.out.println(f.buscar(1));    // null: borrado
        }
    }
}
```

:::aviso{title="writeUTF no tiene tamaño fijo"}
`writeUTF` ocupa distinto según el texto («Ana» no ocupa lo mismo que «Íñigo»). En registros
fijos, escribe un número constante de caracteres con `writeChars`, o un número constante de
bytes comprobando que no se parta ningún carácter.
:::

Si los registros tienen tamaño variable, el acceso aleatorio exige un **índice** auxiliar que
guarde la posición de cada uno.

## NIO: canales y búferes

Para ficheros grandes o rendimiento elevado, `java.nio.channels.FileChannel` trabaja con
`ByteBuffer`, permite posicionarse, bloquear regiones y mapear el fichero en memoria.

```java
import java.io.IOException;
import java.nio.ByteBuffer;
import java.nio.channels.FileChannel;
import java.nio.file.Path;
import java.nio.file.StandardOpenOption;

public class Canal {
    public static void main(String[] args) throws IOException {
        try (FileChannel canal = FileChannel.open(Path.of("numeros.bin"),
                StandardOpenOption.CREATE, StandardOpenOption.READ, StandardOpenOption.WRITE)) {

            ByteBuffer bufer = ByteBuffer.allocate(Integer.BYTES);
            bufer.putInt(42).flip();           // flip: de escribir a leer en el búfer
            canal.write(bufer, 8);             // en la posición 8

            bufer.clear();
            canal.read(bufer, 8);
            bufer.flip();
            System.out.println(bufer.getInt()); // 42
        }
    }
}
```

## ¿Secuencial o aleatorio?

| Criterio | Secuencial | Aleatorio |
| --- | --- | --- |
| Patrón de lectura | Todo el fichero | Registros concretos |
| Tamaño de registro | Variable | Fijo (o con índice) |
| Modificar un dato | Reescribir el fichero | Sobrescribir en su posición |
| Aprovechamiento del espacio | Alto | Puede haber huecos y relleno |
| Ejemplos | Logs, CSV, exportaciones | Ficheros de registros, motores de bases de datos |
| Complejidad | Baja | Media |

## Conversión entre formatos

Convertir consiste en **leer** un formato a objetos y **escribir** esos objetos en otro. Así se
separan responsabilidades y se evitan N × N conversores.

```mermaid
flowchart LR
  CSV["CSV"] --> O["List de Alumno"]
  BIN["Binario"] --> O
  O --> J["JSON"]
  O --> X["XML"]
  O --> D["Fichero aleatorio"]
```

## Excepciones

| Excepción | Causa típica |
| --- | --- |
| `NoSuchFileException` / `FileNotFoundException` | La ruta no existe |
| `FileAlreadyExistsException` | Se intenta crear algo que ya existe |
| `AccessDeniedException` | Faltan permisos |
| `DirectoryNotEmptyException` | Borrado de un directorio con contenido |
| `EOFException` | Se lee más allá del final |
| `MalformedInputException` | La codificación no coincide con el contenido |

```java
import java.io.IOException;
import java.nio.charset.MalformedInputException;
import java.nio.file.Files;
import java.nio.file.NoSuchFileException;
import java.nio.file.Path;

public class Errores {
    public static void main(String[] args) {
        Path ruta = Path.of("no-existe.txt");
        try {
            System.out.println(Files.readString(ruta));
        } catch (NoSuchFileException e) {
            System.err.println("No existe el fichero " + e.getFile());
        } catch (MalformedInputException e) {
            System.err.println("El fichero no está en UTF-8");
        } catch (IOException e) {
            System.err.println("Error de E/S: " + e.getMessage());
        }
    }
}
```

Captura primero las excepciones concretas, no dejes bloques `catch` vacíos sin justificar y no
compruebes solo con `exists` antes de abrir: el fichero puede cambiar entre ambas operaciones.

## Ficheros de configuración

```java
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Properties;

public class Configuracion {
    public static void main(String[] args) throws IOException {
        Path ruta = Path.of("app.properties");
        var props = new Properties();
        props.setProperty("db.url", "jdbc:postgresql://localhost:5432/academia");

        try (var out = Files.newBufferedWriter(ruta, StandardCharsets.UTF_8)) {
            props.store(out, "Configuración de la aplicación");
        }

        var leidas = new Properties();
        try (var in = Files.newBufferedReader(ruta, StandardCharsets.UTF_8)) {
            leidas.load(in);
        }
        System.out.println(leidas.getProperty("db.url"));
        System.out.println(leidas.getProperty("db.pool", "10"));  // valor por defecto
    }
}
```

## Pruebas

JUnit 5 ofrece `@TempDir`, un directorio temporal que se borra al terminar.

```java
import static org.junit.jupiter.api.Assertions.assertEquals;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

class ContadorTest {
    @TempDir
    Path carpeta;

    @Test
    void cuentaSoloLineasConTexto() throws IOException {
        Path ruta = Files.write(carpeta.resolve("a.txt"), List.of("uno", "", "   ", "dos"));
        assertEquals(2, Contador.contarNoVacias(ruta));
    }
}
```

Casos que conviene probar: fichero vacío, inexistente, sin salto de línea final, con acentos y
muy grande.

## Errores habituales

- No cerrar flujos, o usar `Files.lines` sin `try-with-resources`.
- Cargar en memoria un fichero enorme con `readAllLines`.
- Leer los datos binarios en un orden distinto al de escritura.
- Calcular mal el tamaño del registro (recuerda: un `char` son 2 bytes).
- Olvidar el segundo y tercer argumento de `write(bufer, 0, leidos)`.

## Ejercicios

::::ejercicio{#ej-2 title="Leer la última línea sin recorrer el fichero"}
Implementa un método `ultimaLinea(Path ruta)` que devuelva la última línea de un fichero
de texto UTF-8 sin leerlo entero. Debe funcionar con ficheros de varios gigabytes.

*Pista:* abre el fichero en modo lectura, colócate al final y retrocede byte a byte hasta
encontrar un salto de línea. Decodifica los bytes **después** de localizarlo.

:::solucion
```java
import java.io.IOException;
import java.io.RandomAccessFile;
import java.nio.charset.StandardCharsets;
import java.nio.file.Path;

public class UltimaLinea {
    public static String ultimaLinea(Path ruta) throws IOException {
        try (var fichero = new RandomAccessFile(ruta.toFile(), "r")) {
            long fin = fichero.length();

            // Descartar los saltos de línea finales (\n o \r\n)
            while (fin > 0) {
                fichero.seek(fin - 1);
                int b = fichero.read();
                if (b != '\n' && b != '\r') break;
                fin--;
            }

            long inicio = fin;
            while (inicio > 0) {
                fichero.seek(inicio - 1);
                if (fichero.read() == '\n') break;
                inicio--;
            }

            byte[] bytes = new byte[Math.toIntExact(fin - inicio)];
            fichero.seek(inicio);
            fichero.readFully(bytes);
            return new String(bytes, StandardCharsets.UTF_8);
        }
    }
}
```

Funciona con UTF-8 porque el byte `\n` (0x0A) nunca forma parte de un carácter de varios
bytes. Leer byte a byte con `RandomAccessFile` es lento en líneas muy largas; una mejora es
retroceder por bloques de 4 KB.
:::
::::

::::ejercicio{#ej-2-2 title="Estadísticas de un log"}
Cada línea de `app.log` tiene el formato `2026-01-15T10:00:00 NIVEL mensaje`. Escribe un
método que devuelva cuántas líneas hay de cada nivel sin cargar el fichero en memoria.

:::solucion
```java
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Map;
import java.util.TreeMap;
import java.util.stream.Collectors;

public class Estadisticas {
    public static Map<String, Long> porNivel(Path log) throws IOException {
        try (var lineas = Files.lines(log)) {
            return lineas.map(l -> l.split(" ", 3))
                    .filter(p -> p.length >= 2)
                    .collect(Collectors.groupingBy(p -> p[1], TreeMap::new,
                            Collectors.counting()));
        }
    }
}
```
:::
::::

::::ejercicio{#ej-2-3 title="Subir nota en un fichero aleatorio"}
Usando `FicheroAlumnos`, escribe un método que sume 0,5 puntos (máximo 10) a todos los alumnos
activos.

:::solucion
```java
import java.io.IOException;

public class SubirNotas {
    public static void subir(FicheroAlumnos f) throws IOException {
        for (int id = 1; id <= f.numeroRegistros(); id++) {
            var a = f.buscar(id);
            if (a != null) {
                double nota = Math.min(10, a.nota() + 0.5);
                f.guardar(new FicheroAlumnos.Alumno(a.id(), a.nombre(), nota));
            }
        }
    }
}
```
:::
::::

::::ejercicio{#ej-2-4 title="Del CSV al fichero aleatorio"}
Combina `AlumnosCsv` y `FicheroAlumnos` para importar un CSV `id;nombre;nota` a un fichero de
registros fijos. ¿Qué pasa si el CSV contiene el identificador 1 000 000?

:::solucion
```java
import java.io.IOException;
import java.nio.file.Path;

public class Importador {
    public static void importar(Path csv, Path destino) throws IOException {
        try (var f = new FicheroAlumnos(destino)) {
            for (var a : AlumnosCsv.leer(csv)) {
                f.guardar(new FicheroAlumnos.Alumno(a.id(), a.nombre(), a.nota()));
            }
        }
    }
}
```

Con el identificador 1 000 000 el fichero mediría unos 53 MB, casi todo huecos. La
correspondencia directa entre clave y posición solo es adecuada si las claves son
consecutivas; si no, hace falta un índice o una función de dispersión.
:::
::::

## Resumen

- `Path` y `Files` cubren la gestión de ficheros y directorios.
- Los flujos procesan datos de forma incremental; ciérralos con `try-with-resources`.
- Bytes para datos binarios, caracteres para texto, y siempre una codificación explícita.
- `Data*Stream` guarda primitivos; la serialización, objetos completos.
- El acceso secuencial es simple y eficiente para procesar todo el contenido.
- El acceso aleatorio brilla con registros de tamaño fijo o con índices.
- El formato, el orden de los campos y el juego de caracteres son el contrato del fichero.
