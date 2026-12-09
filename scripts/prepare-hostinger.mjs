import { existsSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

/**
 * Revisa que el build esté listo para subir a Hostinger:
 * cada página prerenderizada con su HTML y la versión de respaldo (index.csr.html)
 * que el .htaccess usa para mostrar la 404.
 */
const browserDir = join(process.cwd(), 'dist', 'NeoWeb', 'browser');

if (!existsSync(browserDir)) {
  console.error(`No se encontró ${browserDir}. Ejecuta "npm run build" primero.`);
  process.exit(1);
}

if (!existsSync(join(browserDir, 'index.csr.html'))) {
  console.error('Falta index.csr.html: el .htaccess lo necesita para la página 404.');
  process.exit(1);
}

const pages = [];
const walk = (dir, route) => {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory() && name !== 'assets' && name !== 'brand') {
      if (existsSync(join(full, 'index.html'))) pages.push(`${route}/${name}`);
      walk(full, `${route}/${name}`);
    }
  }
};
walk(browserDir, '');

const required = ['/inicio', '/portafolio', '/nosotros', '/contacto'];
const missing = required.filter((route) => !pages.includes(route));
if (missing.length) {
  console.error(`Faltan páginas prerenderizadas: ${missing.join(', ')}`);
  process.exit(1);
}

console.log(`Hostinger: ${pages.length} páginas prerenderizadas listas para subir.`);
