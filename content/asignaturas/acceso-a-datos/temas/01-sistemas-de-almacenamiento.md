---
title: Sistemas de almacenamiento
description: Jerarquía, medidas, tecnologías y redundancia del almacenamiento.
duracion: 4 h
tags: [almacenamiento, RAID, hardware]
---

## Objetivos

Al terminar este tema deberías ser capaz de:

- Explicar qué significa que un dato sea **persistente** y por qué las aplicaciones lo necesitan.
- Situar cada tipo de almacenamiento en la jerarquía de memoria.
- Manejar con soltura las unidades de capacidad y las tasas de transferencia.
- Comparar HDD, SSD, DAS, NAS, SAN y almacenamiento en la nube según el uso previsto.
- Elegir un nivel de RAID justificando capacidad, rendimiento y tolerancia a fallos.
- Diseñar una estrategia básica de copias de seguridad.
- Elegir entre ficheros y los distintos tipos de base de datos para una aplicación concreta.

:::nota{title="Punto de partida"}
Un sistema de almacenamiento no es solo «un disco grande». Lo que lo hace útil es su
combinación de **capacidad**, **velocidad**, **durabilidad** y **coste**. En este tema
vamos a aprender a comparar esas cuatro dimensiones.
:::

## Por qué estudiar almacenamiento en Acceso a Datos

Cuando un programa termina, todo lo que tenía en memoria (variables, objetos, listas)
desaparece. La **persistencia** es la capacidad de que los datos sobrevivan al proceso que
los creó.

```java
List<Alumno> alumnos = new ArrayList<>();
alumnos.add(new Alumno(1, "Ana"));
// Al cerrar el programa, la lista se pierde.
// Para conservarla hay que escribirla en un fichero o en una base de datos.
```

El módulo de Acceso a Datos estudia **cómo** guardar y recuperar información desde una
aplicación. Este es el mapa del curso:

```mermaid
flowchart TD
  A["Aplicación Java"] --> F["Ficheros<br/>temas 2 y 3"]
  A --> R["Base de datos relacional<br/>JDBC: tema 4"]
  A --> O["Objetos y objeto-relacional<br/>tema 5"]
  A --> D["Documentales<br/>MongoDB: tema 6"]
  A --> X["XML nativas<br/>tema 7"]
  A --> M["ORM y componentes<br/>tema 8"]
  M --> R
```

Todas esas opciones acaban escribiendo en un dispositivo físico. Conocerlo permite entender
por qué unas operaciones tardan microsegundos y otras milisegundos.

## La jerarquía de almacenamiento

La CPU trabaja con datos que están muy cerca de ella; a medida que nos alejamos, la
capacidad crece y la latencia también. Esta es la jerarquía típica, con **órdenes de
magnitud orientativos**:

```mermaid
flowchart TD
  R["Registros de la CPU<br/>menos de 1 ns"] --> C["Caché L1, L2, L3<br/>1-40 ns"]
  C --> RAM["Memoria principal<br/>~100 ns"]
  RAM --> SSD["SSD NVMe<br/>~20-100 µs"]
  SSD --> HDD["Disco duro<br/>~5-15 ms"]
  HDD --> CINTA["Cinta y archivo en frío<br/>segundos, minutos u horas"]
```

El almacenamiento en red (NAS, SAN, nube) no es un escalón fijo: su latencia es la del
soporte remoto **más** la de la red, y va desde menos de 1 ms en una SAN hasta decenas o
cientos de milisegundos en un servicio en la nube lejano.

### Memoria volátil y no volátil

| Característica | Volátil | No volátil |
| --- | --- | --- |
| ¿Conserva datos sin corriente? | No | Sí |
| Ejemplos | Registros, caché, RAM | SSD, HDD, cinta, discos ópticos |
| Velocidad | Muy alta | Menor |
| Papel | Trabajo en curso | Persistencia |

### El principio de localidad

Los niveles rápidos guardan **copias** de los datos más utilizados de los niveles lentos.
Funciona porque los programas no acceden al azar:

- **Localidad temporal**: si un dato se usa, es probable que se vuelva a usar pronto.
- **Localidad espacial**: si se usa un dato, es probable que se usen los contiguos.

Este principio explica los **búferes** de Java (tema 2), la caché de páginas del sistema
operativo, el *buffer pool* de un SGBD y la caché de primer nivel de un ORM (tema 8).

### Para hacerse una idea de la escala

Si un acceso a RAM (100 ns) durase **1 segundo**, a la misma escala:

| Operación | Tiempo real | Tiempo a escala |
| --- | --- | --- |
| Acceso a RAM | 100 ns | 1 s |
| Lectura aleatoria en SSD NVMe | 50 µs | 8 minutos |
| Acceso en disco duro | 10 ms | 28 horas |
| Petición a un servidor lejano | 100 ms | 11,5 días |

Conclusión práctica: **reducir el número de accesos** (a disco o a red) suele importar mucho
más que optimizar el código que procesa los datos.

## Capacidad y velocidad

### Unidades de capacidad

| Unidad decimal | Valor | Unidad binaria | Valor |
| --- | --- | --- | --- |
| KB (kilobyte) | 10³ bytes | KiB (kibibyte) | 2¹⁰ = 1 024 bytes |
| MB (megabyte) | 10⁶ bytes | MiB (mebibyte) | 2²⁰ bytes |
| GB (gigabyte) | 10⁹ bytes | GiB (gibibyte) | 2³⁰ bytes |
| TB (terabyte) | 10¹² bytes | TiB (tebibyte) | 2⁴⁰ bytes |
| PB (petabyte) | 10¹⁵ bytes | PiB (pebibyte) | 2⁵⁰ bytes |

:::aviso{title="KB no es lo mismo que KiB"}
Los fabricantes usan potencias de 10 (1 KB = 1 000 bytes). Algunos sistemas operativos
calculan con potencias de 2 (1 KiB = 1 024 bytes). Por eso un disco «de 1 TB» aparece como
unos 931 GiB: no falta espacio, cambia la unidad de medida.
:::

Cálculo: `1 000 000 000 000 / 1 073 741 824 ≈ 931,3 GiB`.

### Bits y bytes

Un byte son 8 bits. Las redes se miden en **bits** por segundo (b minúscula) y el
almacenamiento en **bytes** por segundo (B mayúscula). Una red de 1 Gb/s transfiere como
máximo 1 000 / 8 = **125 MB/s**, menos que un SSD SATA.

### Las tres métricas de rendimiento

| Métrica | Qué mide | Cuándo importa |
| --- | --- | --- |
| **Latencia** | Tiempo hasta completar una operación | Aplicaciones interactivas, transacciones |
| **Tasa de transferencia** | MB/s o GB/s | Ficheros grandes, copias, vídeo |
| **IOPS** | Operaciones de E/S por segundo | Accesos pequeños y aleatorios, bases de datos |

Las tres se relacionan:

```text
tasa de transferencia = IOPS × tamaño de cada operación
```

Un disco que sostiene 150 IOPS con bloques de 4 KB solo mueve 0,6 MB/s en lectura
aleatoria, aunque en lectura secuencial supere los 150 MB/s.

### Secuencial frente a aleatorio

En un acceso **secuencial** se leen bloques contiguos; en uno **aleatorio**, posiciones
dispersas. La diferencia es enorme en un disco duro (el cabezal tiene que moverse) y menor,
aunque apreciable, en un SSD.

## Tecnologías de almacenamiento

### Disco duro (HDD)

Guarda los datos magnéticamente en platos que giran (5 400 a 15 000 rpm). El tiempo de
acceso es la suma de:

- **Tiempo de búsqueda**: mover el cabezal a la pista.
- **Latencia rotacional**: esperar a que el sector pase bajo el cabezal. De media, media
  vuelta: a 7 200 rpm son `60 000 / 7 200 / 2 ≈ 4,17 ms`.
- **Tiempo de transferencia**: leer los datos.

### Unidad de estado sólido (SSD)

Usa memoria flash NAND, sin piezas móviles. Particularidades:

- Se lee y escribe por **páginas**, pero se borra por **bloques** (conjuntos de páginas).
- Cada celda soporta un número limitado de escrituras; el controlador reparte el desgaste
  (*wear leveling*). La resistencia se indica en **TBW** (terabytes escritos).
- El comando **TRIM** informa al SSD de qué bloques ya no se usan.
- Según los bits por celda: SLC (1), MLC (2), TLC (3), QLC (4). Más bits abaratan el coste
  y reducen velocidad y durabilidad.

**SATA** y **NVMe** no son tipos de memoria, sino formas de conectarla. SATA III está
limitado a unos 600 MB/s; NVMe usa el bus PCIe y alcanza varios GB/s con muchas colas en
paralelo. **M.2** es solo un formato físico: puede ser SATA o NVMe.

### Comparativa

| Tecnología | Ventajas | Limitaciones | Uso típico |
| --- | --- | --- | --- |
| HDD | Gran capacidad a bajo coste | Latencia alta, piezas móviles | Archivo, copias, NAS económicos |
| SSD SATA | Sin piezas móviles, baja latencia | Limitado por el bus SATA | Equipos de trabajo |
| SSD NVMe | Máximo rendimiento | Coste por TB mayor | Sistemas operativos y bases de datos |
| Cinta (LTO) | Muy barata por TB, larga duración, se guarda desconectada | Acceso secuencial | Archivo y copias a largo plazo |
| Óptico | Barato para distribuir | Poca capacidad y velocidad | En desuso |

## Arquitecturas: dónde está el disco

| Arquitectura | Qué ofrece al cliente | Conexión / protocolo | Uso típico |
| --- | --- | --- | --- |
| **DAS** (conexión directa) | Discos propios del equipo | SATA, SAS, NVMe, USB | Un solo ordenador o servidor |
| **NAS** (red) | **Ficheros** compartidos | Ethernet: SMB, NFS | Equipos pequeños y medianos |
| **SAN** (red dedicada) | **Bloques**, como un disco local | Fibre Channel, iSCSI, NVMe-oF | Virtualización, datos críticos |
| **Objetos** (nube) | **Objetos** con clave y metadatos | HTTP (API tipo S3) | Imágenes, copias, grandes volúmenes |

```mermaid
flowchart LR
  subgraph NAS
    C1["Cliente"] -- "ficheros (SMB/NFS)" --> N["Servidor NAS<br/>sistema de ficheros + discos"]
  end
  subgraph SAN
    C2["Servidor<br/>sistema de ficheros"] -- "bloques (iSCSI/FC)" --> S["Cabina de discos"]
  end
```

La pregunta clave para distinguirlos es **quién gestiona el sistema de ficheros**: en un NAS
lo gestiona el propio NAS; en una SAN, el servidor que recibe los bloques.

### Sistemas de ficheros

El sistema de ficheros organiza los bloques del disco en ficheros y directorios, y guarda
sus **metadatos** (tamaño, fechas, permisos).

| Sistema | Sistema operativo habitual | Destacado |
| --- | --- | --- |
| NTFS | Windows | Permisos ACL, registro de transacciones |
| ext4 | Linux | Estable, con *journaling* |
| XFS | Linux (servidores) | Muy bueno con ficheros grandes |
| Btrfs / ZFS | Linux, BSD | Instantáneas y sumas de comprobación |
| APFS | macOS | Instantáneas, optimizado para SSD |
| FAT32 / exFAT | Intercambio en USB | FAT32 no admite ficheros de 4 GiB o más |

El ***journaling*** anota las operaciones antes de aplicarlas para recuperar la coherencia
tras un apagón. Las bases de datos usan la misma idea: el registro de escritura anticipada
(*WAL*).

## RAID: redundancia y rendimiento

**RAID** (*Redundant Array of Independent Disks*) combina varios discos para mejorar el
rendimiento, la disponibilidad o ambos. Se apoya en tres técnicas:

- **Striping** (división en bandas): reparte los datos entre discos.
- **Mirroring** (espejo): duplica los datos.
- **Paridad**: guarda información calculada que permite reconstruir un disco perdido.

| Nivel | Discos mínimos | Fallos tolerados | Capacidad útil (n discos) | Lectura | Escritura |
| --- | --- | --- | --- | --- | --- |
| RAID 0 | 2 | Ninguno | n | Muy buena | Muy buena |
| RAID 1 | 2 | n − 1 | 1 disco | Buena | Como un disco |
| RAID 5 | 3 | 1 | n − 1 | Buena | Penalizada por la paridad |
| RAID 6 | 4 | 2 | n − 2 | Buena | Más penalizada |
| RAID 10 | 4 | 1 por cada espejo | n / 2 | Muy buena | Muy buena |

### Cómo funciona la paridad

Se usa la operación XOR (⊕), que devuelve 1 cuando los bits son distintos:

```text
Disco A:  1011 0010
Disco B:  0110 1100
Paridad:  A ⊕ B = 1101 1110

Si falla el disco B:  A ⊕ Paridad = 0110 1100  → recuperado
```

En RAID 5 la paridad se **reparte** entre todos los discos para que ninguno sea un cuello de
botella. RAID 6 añade una segunda paridad independiente.

### Reconstrucción y repuestos

Cuando un disco falla, la matriz trabaja en modo **degradado** hasta sustituirlo. La
reconstrucción puede durar muchas horas en discos grandes, con el resto muy exigidos; un
segundo fallo durante ese tiempo destruye un RAID 5. Un disco de repuesto (***hot spare***)
permite empezar a reconstruir de inmediato.

El RAID puede ser por **hardware** (controladora dedicada) o por **software** (`mdadm` en
Linux, Espacios de almacenamiento en Windows, ZFS).

:::peligro{title="RAID no es una copia de seguridad"}
RAID protege frente al fallo de un disco, pero no frente a un borrado accidental, un
*ransomware* o un incendio: el error se replica al instante en todos los discos.
:::

## Copias de seguridad

### La regla 3-2-1

- **3** copias de los datos (el original y dos copias).
- En **2** soportes distintos.
- **1** de ellas en otra ubicación.

Una ampliación habitual (3-2-1-1-0) añade una copia **inmutable o desconectada** y **0**
errores al verificar la restauración.

### Tipos de copia

| Tipo | Qué copia | Restauración | Espacio |
| --- | --- | --- | --- |
| Completa | Todo | La más sencilla: una copia | Mucho |
| Diferencial | Cambios desde la última completa | Completa + última diferencial | Crece cada día |
| Incremental | Cambios desde la última copia de cualquier tipo | Completa + todas las incrementales | Mínimo |

### RPO y RTO

- **RPO** (*Recovery Point Objective*): cuántos datos se pueden perder, medido en tiempo. Si
  se copia cada noche, el RPO es de hasta 24 horas.
- **RTO** (*Recovery Time Objective*): cuánto se puede tardar en volver a funcionar.

Una copia que nunca se ha restaurado no está verificada. En PostgreSQL:

```bash
pg_dump -U alumno -F c -f academia.dump academia      # copia
pg_restore -U alumno -d academia_prueba academia.dump # restauración de prueba
```

## Disponibilidad, integridad y seguridad

- **Disponibilidad**: el sistema responde cuando se necesita. Un 99,9 % permite unas 8,8
  horas de parada al año; un 99,99 %, unos 53 minutos.
- **Integridad**: los datos no se han alterado. Se comprueba con sumas de verificación.
- **Confidencialidad**: solo accede quien debe. Se consigue con permisos y cifrado, en reposo
  (LUKS, BitLocker) y en tránsito (TLS).

```bash
sha256sum copia.zip > copia.sha256   # generar la huella
sha256sum -c copia.sha256            # comprobar que no ha cambiado
```

Si se almacenan datos personales, hay que cumplir el **RGPD** y la **LOPDGDD**:
minimización de datos, control de acceso, plazos de conservación y medidas de seguridad.

## Del fichero a la base de datos

| Necesidad | Opción recomendable |
| --- | --- |
| Configuración de una aplicación | Fichero `properties`, JSON o XML |
| Registro de actividad | Fichero de texto secuencial |
| Datos estructurados con relaciones y transacciones | Base de datos relacional (PostgreSQL, MariaDB) |
| Aplicación local de un solo usuario | Base de datos embebida (SQLite, H2) |
| Documentos con estructura variable | Base de datos documental (MongoDB) |
| Grandes colecciones de documentos XML | Base de datos XML nativa (BaseX, eXist-db) |
| Imágenes, vídeos, adjuntos | Sistema de ficheros u objetos; en la base de datos, la ruta |

Los ficheros son sencillos, pero obligan a programar a mano la búsqueda, la concurrencia, la
integridad y la recuperación ante fallos. Un **SGBD** (sistema gestor de bases de datos)
ofrece todo eso ya resuelto.

## Comprobar el almacenamiento en Linux

```bash
# Capacidad y uso de los sistemas de archivos
df -h

# Espacio que ocupa cada elemento de un directorio
du -sh *

# Discos y particiones con su sistema de archivos
lsblk -f

# Información SMART del disco /dev/sda (paquete smartmontools)
sudo smartctl -a /dev/sda

# Actividad de E/S en tiempo real (paquete sysstat)
iostat -x 2
```

`df -h` responde a «¿cuánto queda libre?», `du` a «¿qué está ocupando el espacio?» y
`lsblk -f` permite identificar qué dispositivo contiene cada sistema de archivos.

En Windows (PowerShell): `Get-Volume`, `Get-PhysicalDisk`.

### Desde Java

```java
import java.io.IOException;
import java.nio.file.FileStore;
import java.nio.file.FileSystems;

public class InfoAlmacenamiento {
    public static void main(String[] args) throws IOException {
        for (FileStore almacen : FileSystems.getDefault().getFileStores()) {
            double total = almacen.getTotalSpace() / 1e9;
            double libre = almacen.getUsableSpace() / 1e9;
            System.out.printf("%-30s %-8s %10.1f GB  libres: %10.1f GB%n",
                    almacen.name(), almacen.type(), total, libre);
        }
    }
}
```

## Errores habituales

- Confundir **RAID** con copia de seguridad.
- Comparar discos solo por capacidad, ignorando latencia e IOPS.
- Confundir Mb/s con MB/s.
- Guardar la única copia en el mismo equipo que el original.
- Creer que un borrado o un formateo rápido destruye los datos.

## Ejercicios

::::ejercicio{#ej-1 title="Dimensionar un NAS"}
Un servidor NAS dispone de cuatro discos de 8 TB. Se va a dedicar a guardar copias de
seguridad y se quiere la máxima capacidad posible sin renunciar a la tolerancia a fallos.

1. Calcula la capacidad útil en RAID 5 y en RAID 10.
2. Indica cuántos discos pueden fallar en cada configuración sin perder datos.
3. ¿Qué configuración elegirías y por qué?

:::solucion
**RAID 5**

- Capacidad útil: (4 − 1) × 8 TB = **24 TB**.
- Tolera el fallo de **un** disco.

**RAID 10**

- Capacidad útil: (4 / 2) × 8 TB = **16 TB**.
- Tolera **un** fallo seguro, y un segundo solo si es del otro espejo. Si fallan los dos
  discos de un mismo espejo, se pierden los datos.

**Elección razonada:** para un repositorio de copias, RAID 5 ofrece más capacidad. Con discos
de 8 TB la reconstrucción es larga, así que conviene vigilar el estado SMART y tener un disco
de repuesto. Si se prioriza la seguridad sobre la capacidad, RAID 6 da 16 TB y tolera **dos
fallos cualesquiera**. En todos los casos el NAS necesita además una copia externa.
:::
::::

::::ejercicio{#ej-1-2 title="Capacidad real y tiempo de copia"}
Se compra un disco de 4 TB para copiar 1,5 TB de datos a través de una red de 1 Gb/s.

1. ¿Cuántos TiB mostrará un sistema que use unidades binarias?
2. ¿Cuánto tardará como mínimo la copia?

:::solucion
1. `4 × 10¹² / 2⁴⁰ ≈ 3,64 TiB`.
2. La red da como máximo 125 MB/s. `1 500 000 MB / 125 MB/s = 12 000 s`, es decir,
   **3 h 20 min**. En la práctica será algo más por la sobrecarga de los protocolos.
:::
::::

::::ejercicio{#ej-1-3 title="IOPS frente a MB/s"}
Una base de datos hace 20 000 lecturas aleatorias de 8 KB. Calcula el tiempo aproximado en un
HDD de 150 IOPS y en un SSD de 100 000 IOPS, sin usar caché ni paralelismo adicional.

:::solucion
- HDD: `20 000 / 150 ≈ 133 s`.
- SSD: `20 000 / 100 000 = 0,2 s`.

Solo son 160 MB, que el HDD leería en poco más de un segundo si estuvieran contiguos. Por eso
los **índices** y la **caché** son tan importantes en una base de datos.
:::
::::

::::ejercicio{#ej-1-4 title="Plan de copias"}
Una academia guarda matrículas en un servidor. Puede permitirse perder como máximo un día de
trabajo y necesita recuperar el servicio en 4 horas. Propón un plan de copias.

:::solucion
RPO = 24 h y RTO = 4 h. Propuesta:

- Copia completa semanal (domingo) e incremental cada noche.
- Copia local en un NAS para restaurar rápido y otra cifrada en la nube.
- Retención de varias semanas, con al menos una copia inmutable.
- Prueba de restauración mensual, cronometrada para comprobar el RTO.
:::
::::

## Autoevaluación

1. ¿Qué diferencia hay entre memoria volátil y no volátil?
2. ¿Por qué un NAS y una SAN no son lo mismo?
3. ¿Qué nivel de RAID no ofrece ninguna tolerancia a fallos?
4. ¿Qué indica el RPO?

::::ejercicio{#ej-1-5 title="Respuestas de autoevaluación"}
Responde primero por tu cuenta y después compara.

:::solucion
1. La volátil pierde su contenido sin alimentación; la no volátil lo conserva.
2. El NAS sirve ficheros y gestiona el sistema de ficheros; la SAN sirve bloques y el sistema
   de ficheros lo gestiona el servidor.
3. RAID 0.
4. La cantidad máxima de datos, medida en tiempo, que se acepta perder.
:::
::::

## Resumen

- La persistencia permite que los datos sobrevivan a la ejecución del programa.
- La jerarquía de almacenamiento equilibra latencia, capacidad y coste.
- Capacidad y velocidad son dimensiones distintas: un disco grande puede ser lento.
- RAID mejora la disponibilidad, pero nunca reemplaza a una copia de seguridad.
- La elección de tecnología depende del patrón de acceso, no solo del precio.
- Ficheros y bases de datos resuelven necesidades distintas: el resto del módulo las estudia.
