import { copyFile } from 'node:fs/promises'
import { join } from 'node:path'

const dist = join(process.cwd(), 'dist')

// GitHub Pages sirve 404.html para cualquier ruta desconocida. Al ser una SPA,
// ese archivo debe ser la propia aplicación para que el router resuelva la URL.
await copyFile(join(dist, 'index.html'), join(dist, '404.html'))

console.log('✓ dist/404.html generado para el fallback de GitHub Pages')
