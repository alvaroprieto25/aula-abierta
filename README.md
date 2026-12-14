# Aula Abierta

Plataforma de contenidos educativos para los módulos de informática de Formación
Profesional (DAM, DAW, ASIR y SMR). El contenido se escribe en Markdown y la web se genera
como una aplicación estática, sin servidor ni base de datos.

## Características

- Navegación por ciclo → curso → módulo → tema, con barra lateral siempre disponible.
- Temas en Markdown con tablas, bloques de código resaltados, fórmulas y diagramas Mermaid.
- Directivas para notas, avisos, peligros y ejercicios con solución oculta.
- Modo oscuro por defecto, con conmutador a modo claro.
- Índice lateral de cada tema a partir de sus encabezados.
- Carga perezosa del cuerpo de los temas: el índice de navegación es ligero.
- Diseño responsive con menú lateral deslizante en pantallas pequeñas.
- Listo para publicarse en GitHub Pages mediante GitHub Actions.

## Tecnologías

| Pieza                    | Uso                             |
| ------------------------ | ------------------------------- |
| React 19 + TypeScript    | Interfaz                        |
| Vite                     | Desarrollo y compilación        |
| React Router             | Rutas con `createBrowserRouter` |
| Tailwind CSS             | Estilos y tema                  |
| react-markdown           | Renderizado de contenido        |
| Shiki                    | Resaltado de código             |
| Mermaid                  | Diagramas                       |
| KaTeX                    | Fórmulas matemáticas            |
| Zod                      | Validación del contenido        |
| Vitest + Testing Library | Pruebas                         |

## Puesta en marcha

Requisitos: Node.js 22.22 o superior y npm.

```bash
npm install
npm run dev
```

La web queda disponible en `http://localhost:5173`.

### Scripts

| Comando                                        | Qué hace                                          |
| ---------------------------------------------- | ------------------------------------------------- |
| `npm run dev`                                  | Servidor de desarrollo con recarga en caliente    |
| `npm run build` | Valida el contenido, comprueba tipos, compila y genera `dist/404.html` |
| `npm run preview`                              | Sirve la compilación de producción                |
| `npm run typecheck`                            | Comprueba los tipos con TypeScript                |
| `npm run lint`                                 | Analiza el código con ESLint                      |
| `npm run format`                               | Formatea con Prettier                             |
| `npm test`                                     | Ejecuta las pruebas una vez                       |
| `npm run test:watch`                           | Pruebas en modo vigilancia                        |
| `npm run validate`                             | Valida ciclos, módulos, temas y directivas        |
| `npm run content:new -- <asignatura> "Título"` | Crea un tema nuevo a partir de una plantilla      |

## Estructura del proyecto

```text
aula-abierta/
├─ content/
│  ├─ ciclos/                 # DAM.json, DAW.json, ... (cursos y módulos)
│  ├─ asignaturas/
│  │  └─ acceso-a-datos/
│  │     ├─ asignatura.json   # Nombre, código, resultados de aprendizaje
│  │     └─ temas/
│  │        ├─ 01-....md
│  │        └─ 02-....md
│  └─ material/               # Apuntes originales, no se publica
├─ public/                    # Estáticos: favicon, .nojekyll
├─ scripts/                   # Validación, plantillas y postcompilación
├─ src/
│  ├─ app/                    # Router, layout y errores de ruta
│  ├─ components/
│  │  ├─ content/             # Markdown, código, Mermaid, ejercicios...
│  │  ├─ layout/              # Barra superior y lateral
│  │  └─ ui/                  # Piezas comunes de interfaz
│  ├─ features/
│  │  ├─ content/             # Esquemas, índice, cargador y URLs
│  │  ├─ markdown/            # Directivas de Markdown
│  │  └─ theme/               # Modo claro/oscuro
│  ├─ lib/                    # Resaltado de código
│  ├─ pages/                  # Páginas de la aplicación
│  ├─ styles/                 # Tailwind y estilos globales
│  └─ test/                   # Configuración de pruebas
└─ vite/                      # Plugin de contenido Markdown
```

## Cómo añadir contenido

La guía completa está en [`docs/GUIA-CONTENIDOS.md`](docs/GUIA-CONTENIDOS.md). Resumen:

1. Crea el módulo en `content/asignaturas/<slug>/` con su `asignatura.json`.
2. Añade temas en `content/asignaturas/<slug>/temas/` con nombres `NN-titulo.md`.
3. Registra el módulo en el ciclo correspondiente dentro de `content/ciclos/`.
4. Ejecuta `npm run validate` y comprueba el resultado en `npm run dev`.

Los ciclos comparten módulos: si un mismo módulo se imparte en DAM y DAW, basta con
referenciarlo desde ambos archivos de ciclo.

## Publicación en GitHub Pages

El flujo [`deploy.yml`](.github/workflows/deploy.yml) compila y publica la web en cada
`push` a `main`.

1. Sube el proyecto a un repositorio de GitHub.
2. En **Settings → Pages**, selecciona **GitHub Actions** como origen.
3. Haz `push` a `main`. La acción calcula la ruta base a partir del nombre del repositorio.

Si publicas en una ruta distinta o usas un dominio propio, define `BASE_PATH` al compilar:

```bash
BASE_PATH=/mi-ruta/ npm run build
```

El archivo `dist/404.html` es una copia de `index.html` para que las rutas profundas
funcionen al recargar la página.

## Estado del contenido

Actualmente está publicado el ciclo **DAM** con el módulo **Acceso a Datos** (segundo
curso). El resto de módulos y ciclos se irán incorporando de forma incremental.
