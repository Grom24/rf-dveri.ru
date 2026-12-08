/**
 * @fileOverview Автосбор HTML-страниц из папки pages для Vite MPA input
 */
import { resolve, basename, relative } from 'path'
import { readdirSync, statSync } from 'fs'

const __dirname = import.meta.dirname
const pagesDir = resolve(__dirname, '../pages')

function collectHtmlFiles(dir) {
  const entries = readdirSync(dir)
  const result = []

  for (const entry of entries) {
    const fullPath = resolve(dir, entry)

    if (statSync(fullPath).isDirectory()) {
      result.push(...collectHtmlFiles(fullPath))
      continue
    }

    if (!entry.endsWith('.html')) continue

    const rel = relative(pagesDir, fullPath)
    const name = rel.replace(/\.html$/, '').replaceAll('\\', '/')

    console.log('name of the page', name);

    result.push({ name, path: fullPath })
  }

  return result
}

// Публичные адреса разделов совпадают с адресами CMS.
const innerRoutes = [
  'dveri_optom',
  'dostavka_i_oplata',
  'ustanovka_dverej',
  'garantiya_i_vozvrat',
  'about/vakansii',
  'poleznye_sovety',
  'poleznye_sovety/otdelka-otkosov-vhodnoj-dveri',
  'about/novosti',
  'about/otzyvy',
]

const pages = [
  { name: 'index', path: resolve(__dirname, '../index.html') },
  ...collectHtmlFiles(pagesDir),
  ...innerRoutes.map(route => ({
    name: route,
    path: resolve(__dirname, '..', route, 'index.html'),
  })),
]

export default pages
