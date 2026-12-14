---
title: Sistemas de almacenamiento
description: Jerarquía, medidas, tecnologías y redundancia del almacenamiento.
duracion: 4 h
tags: [almacenamiento, RAID, hardware]
---

## Objetivos

Al terminar este tema deberías ser capaz de:

- Situar cada tipo de almacenamiento en la jerarquía de memoria.
- Manejar con soltura las unidades de capacidad y las tasas de transferencia.
- Comparar HDD, SSD, NAS y SAN según el uso previsto.
- Elegir un nivel de RAID justificando capacidad, rendimiento y tolerancia a fallos.

:::nota{title="Punto de partida"}
Un sistema de almacenamiento no es solo «un disco grande». Lo que lo hace útil es su
combinación de **capacidad**, **velocidad**, **durabilidad** y **coste**. En este tema
vamos a aprender a comparar esas cuatro dimensiones.
:::

## La jerarquía de almacenamiento

La CPU trabaja con datos que están muy cerca de ella; a medida que nos alejamos, la
capacidad crece y la latencia también. Esta es la jerarquía típica:

```mermaid
flowchart TD
  R["Registros de la CPU<br/>~1 ns"] --> C["Caché L1/L2/L3<br/>~10 ns"]
  C --> RAM["Memoria principal<br/>~100 ns"]
  RAM --> SSD["SSD NVMe<br/>~0,1 ms"]
  SSD --> HDD["Disco duro<br/>~10 ms"]
  HDD --> RED["Almacenamiento en red<br/>~1-10 ms"]
  RED --> CINTA["Cinta y archivo<br/>minutos"]
```

Cada nivel guarda una **copia** de los datos del nivel inferior para evitar esperas. Ese
es el principio de localidad: si un dato se usa, es probable que se vuelva a usar pronto.

## Capacidad y velocidad

| Unidad | Equivalencia decimal | Uso habitual |
| --- | --- | --- |
| KB | 1 000 bytes | Texto pequeño |
| MB | 1 000 KB | Documentos, imágenes |
| GB | 1 000 MB | Aplicaciones, películas |
| TB | 1 000 GB | Discos, copias de seguridad |
| PB | 1 000 TB | Centros de datos |

:::aviso{title="KB no es lo mismo que KiB"}
Los fabricantes usan potencias de 10 (1 KB = 1 000 bytes). Muchos sistemas operativos
usan potencias de 2 (1 KiB = 1 024 bytes). Por eso un disco «de 1 TB» aparece como unos
931 GiB: no falta espacio, cambia la unidad de medida.
:::

La velocidad se expresa de dos formas:

- **Tasa de transferencia**: MB/s o GB/s; importa en lecturas y escrituras grandes.
- **IOPS**: operaciones de entrada/salida por segundo; importa en accesos pequeños y aleatorios.

## Tecnologías de almacenamiento

| Tecnología | Ventajas | Limitaciones | Uso típico |
| --- | --- | --- | --- |
| HDD | Gran capacidad a bajo coste | Latencia alta, piezas móviles | Archivo, copias, NAS económicos |
| SSD SATA | Sin piezas móviles, muy rápido | Limitado por el bus SATA | Equipos de trabajo |
| SSD NVMe | Máximo rendimiento y baja latencia | Coste por TB mayor | Sistemas operativos y bases de datos |
| NAS | Compartición por red sencilla | Depende de la red | Equipos pequeños y medianos |
| SAN | Bloques de disco para servidores | Coste y complejidad | Virtualización y datos críticos |

## RAID: redundancia y rendimiento

**RAID** combina varios discos para mejorar el rendimiento, la disponibilidad o ambos.

| Nivel | Discos mínimos | Tolerancia | Capacidad útil |
| --- | --- | --- | --- |
| RAID 0 | 2 | Ninguna | 100 % |
| RAID 1 | 2 | 1 disco | 50 % |
| RAID 5 | 3 | 1 disco | n − 1 discos |
| RAID 6 | 4 | 2 discos | n − 2 discos |
| RAID 10 | 4 | 1 por espejo | 50 % |

:::peligro{title="RAID no es una copia de seguridad"}
RAID protege frente al fallo de un disco, pero no frente a un borrado accidental, un
ransomware o un incendio. Una copia de seguridad debe estar en otro soporte y, a ser
posible, en otra ubicación (regla 3-2-1).
:::

## Comprobar el almacenamiento en Linux

```bash
# Capacidad y uso de los sistemas de archivos
df -h

# Discos y particiones con su sistema de archivos
lsblk -f

# Información SMART del disco /dev/sda
sudo smartctl -a /dev/sda
```

`df -h` responde a «¿cuánto queda libre?»; `lsblk -f` permite identificar qué dispositivo
contiene cada sistema de archivos.

::::ejercicio{#ej-1 title="Dimensionar un NAS"}
Un servidor NAS dispone de cuatro discos de 8 TB. Se va a dedicar a guardar copias de
seguridad y se quiere maximizar la capacidad sacrificando la mínima tolerancia a fallos.

1. Calcula la capacidad útil en RAID 5 y en RAID 10.
2. Indica cuántos discos puede fallar cada configuración sin perder datos.
3. ¿Qué configuración elegirías y por qué?

:::solucion
**RAID 5**

- Capacidad útil: (4 − 1) × 8 TB = **24 TB**.
- Tolera el fallo de **un** disco.

**RAID 10**

- Capacidad útil: (4 / 2) × 8 TB = **16 TB**.
- Tolera el fallo de **un disco por cada espejo**; si fallan los dos del mismo espejo, se
  pierden los datos.

**Elección razonada:** para un repositorio de copias, RAID 5 ofrece más capacidad y una
tolerancia suficiente para un equipo pequeño. Conviene añadir un disco de repuesto
(*hot spare*) y, sobre todo, recordar que el NAS no sustituye a una copia externa.
:::
::::

## Resumen

- La jerarquía de almacenamiento equilibra latencia, capacidad y coste.
- Capacidad y velocidad son dimensiones distintas: un disco grande puede ser lento.
- RAID mejora la disponibilidad, pero nunca reemplaza a una copia de seguridad.
- La elección de tecnología depende del patrón de acceso, no solo del precio.
