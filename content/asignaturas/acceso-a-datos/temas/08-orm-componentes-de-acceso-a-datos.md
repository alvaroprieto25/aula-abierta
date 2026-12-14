---
title: ORM y componentes de acceso a datos
description: Mapeo objeto-relacional con JPA e Hibernate y diseño de componentes reutilizables.
duracion: 7 h
tags: [jpa, hibernate, orm, dao]
---

## Qué veremos

- Qué problema resuelve un ORM y qué coste introduce.
- Entidades, identidad y ciclo de vida.
- Mapeo de relaciones: uno a muchos, muchos a muchos.
- Consultas JPQL y criterios.
- Transacciones y sesión.
- Diseño de repositorios y separación de responsabilidades.
- Cuándo un ORM no es la mejor opción.

:::nota{title="Tema en preparación"}
Este tema está esbozado. Se completará con un proyecto JPA funcional y ejercicios de mapeo.
:::

## Esquema provisional

1. Del JDBC manual al mapeo automático.
2. `@Entity`, `@Id` y generación de identificadores.
3. Relaciones y carga perezosa.
4. JPQL.
5. Transacciones con JPA.
6. Patrón repositorio.
7. Problemas habituales: consultas N+1, sesión cerrada, mapeos incorrectos.
8. Ejemplo integrador con una base de datos real.

## Idea clave

Un ORM no elimina SQL: lo esconde. Cuando el rendimiento importa, sigue siendo necesario
entender qué consultas se están ejecutando.
