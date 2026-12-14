---
title: Bases de datos relacionales y JDBC
description: Conexión a bases de datos, consultas parametrizadas y gestión de transacciones desde Java.
duracion: 8 h
tags: [sql, jdbc, transacciones]
---

## Qué veremos

- El modelo relacional aplicado a una base de datos real.
- El ciclo de vida de una conexión JDBC.
- `Statement`, `PreparedStatement` y `ResultSet`.
- Gestión de transacciones y niveles de aislamiento.
- Prevención de inyección SQL.
- Patrones de acceso: DAO y repositorio.

:::nota{title="Tema en preparación"}
Este tema está esbozado y se completará con una base de datos de ejemplo y ejercicios guiados.
:::

## Esquema provisional

1. Tablas, claves y relaciones.
2. Controladores JDBC y cadenas de conexión.
3. Consultas de lectura: `ResultSet` y mapeo a objetos.
4. Consultas de escritura y actualización de datos.
5. Consultas parametrizadas: por qué `PreparedStatement` es obligatorio.
6. Transacciones: `commit`, `rollback` y savepoints.
7. Agrupaciones de conexiones (*connection pool*).
8. Ejemplo: repositorio de alumnos con pruebas.

## Antes de empezar

```sql
CREATE TABLE alumnos (
  id        INTEGER PRIMARY KEY,
  nombre    VARCHAR(80) NOT NULL,
  email     VARCHAR(120) UNIQUE NOT NULL,
  curso     INTEGER NOT NULL
);
```
