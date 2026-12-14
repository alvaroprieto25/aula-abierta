# Aula Abierta

Plataforma de contenidos educativos para los módulos de informática de Formación
Profesional (DAM, DAW, ASIR y SMR). El contenido se escribe en Markdown y la web se genera
como una aplicación estática, sin servidor ni base de datos.

## Características

- Navegación por ciclo → curso → módulo → tema, con barra lateral plegable en escritorio y deslizante en pantallas pequeñas.
- Temas en Markdown con tablas, bloques de código resaltados, fórmulas y diagramas Mermaid.
- Directivas para notas, avisos, peligros y ejercicios con solución oculta.
- Modo oscuro por defecto, con conmutador a modo claro.
- Índice lateral plegable en cada tema, con versión desplegable en móvil y tablet.
- Preferencias de visualización de los paneles guardadas en el navegador.
- Carga perezosa del cuerpo de los temas: el índice de navegación es ligero.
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

| Comando                                        | Qué hace                                                                         |
| ---------------------------------------------- | -------------------------------------------------------------------------------- |
| `npm run dev`                                  | Servidor de desarrollo con recarga en caliente                                   |
| `npm run build`                                | Valida, comprueba tipos, compila, genera `dist/404.html` y verifica el artefacto |
| `npm run check:build`                          | Verifica que `dist/` contiene la aplicación compilada y todos los temas          |
| `npm run preview`                              | Sirve la compilación de producción                                               |
| `npm run typecheck`                            | Comprueba los tipos con TypeScript                                               |
| `npm run lint`                                 | Analiza el código con ESLint                                                     |
| `npm run format`                               | Formatea con Prettier                                                            |
| `npm test`                                     | Ejecuta las pruebas una vez                                                      |
| `npm run test:watch`                           | Pruebas en modo vigilancia                                                       |
| `npm run validate`                             | Valida ciclos, módulos, temas y directivas                                       |
| `npm run content:new -- <asignatura> "Título"` | Crea un tema nuevo a partir de una plantilla                                     |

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
`push` a `main`. Antes de compilar comprueba que Pages esté usando GitHub Actions; si no,
el workflow falla con un mensaje que indica exactamente qué cambiar.

### Primera publicación

1. Sube el proyecto a un repositorio de GitHub.
2. Abre **Settings → Pages** del repositorio.
3. En **Build and deployment → Source**, selecciona **GitHub Actions**. No uses
   _Deploy from a branch_: la rama contiene el código fuente, no la web compilada.
4. Haz `push` a `main` o lanza el workflow manualmente desde **Actions →
   Deploy to GitHub Pages → Run workflow**.

La web quedará en `https://<usuario>.github.io/<repositorio>/`. Si ya habías publicado
desde una rama, al cambiar el origen a **GitHub Actions** esa publicación se sustituye
por la compilación de Vite.

### Ruta base y dominio propio

El workflow obtiene la ruta base de `actions/configure-pages`, por lo que funciona tanto
en `https://<usuario>.github.io/<repositorio>/` como en un dominio propio. Para compilar
manualmente en una ruta concreta:

```bash
BASE_PATH=/mi-ruta/ npm run build
```

`BASE_PATH` puede indicarse con o sin barra final: `vite.config.ts` la normaliza.

El archivo `dist/404.html` es una copia de `index.html` para que las rutas profundas
funcionen al recargar la página.

### Problemas frecuentes

- **Pantalla en blanco o negra y el HTML servido contiene `/src/main.tsx`**: Pages está
  publicando la rama en lugar del artefacto. El navegador recibe `/src/main.tsx` como
  `application/octet-stream` y bloquea el módulo, así que React no arranca. Cambia
  **Settings → Pages → Source** a **GitHub Actions** y vuelve a ejecutar el workflow.
  Puedes comprobarlo con:

  ```bash
  curl -s https://<usuario>.github.io/<repositorio>/ | grep -c '/src/main.tsx'
  ```

  Debe devolver `0`. Si devuelve `1`, la web publicada sigue siendo el código fuente.

- **`Get Pages site failed. Please verify that the repository has Pages enabled and configured to build using GitHub Actions`**:
  Pages no está activado o sigue configurado como _Deploy from a branch_. Ve a
  **Settings → Pages** y cambia el origen a **GitHub Actions**.
- **La web muestra el código fuente o el `index.html` de la raíz**: Pages está publicando
  la rama `main` en lugar del artefacto de Actions. Cambia el origen como se indica arriba.
- **404 al recargar una ruta profunda**: comprueba que el despliegue haya subido
  `dist/404.html`; `npm run build` lo genera automáticamente.

## Estado del contenido

Actualmente está publicado el ciclo **DAM** con el módulo **Acceso a Datos** (segundo
curso). El resto de módulos y ciclos se irán incorporando de forma incremental.
