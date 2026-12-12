import { readFileSync } from 'node:fs';
import { defineConfig, loadEnv } from 'vite';
import vue from '@vitejs/plugin-vue';

const env = loadEnv('', '..', ['APP_NAME', 'APP_SHORT_NAME']);
const fileName = 'manifest.webmanifest';
const manifest = JSON.parse(readFileSync(new URL('./public/manifest.webmanifest', import.meta.url), 'utf8'));
manifest.name = env.APP_NAME || manifest.name;
manifest.short_name = env.APP_SHORT_NAME || manifest.short_name;
const source = JSON.stringify(manifest, null, 2) + '\n';

const allowedHosts = [
  'control-acceso-qr.com.mx',
  'www.control-acceso-qr.com.mx',
  'control-acceso-qr.mx',
  'www.control-acceso-qr.mx',
  'control-acceso-qr.com',
  'www.control-acceso-qr.com',
];

export default defineConfig({
  base: '/mobile/',
  define: { 'import.meta.env.VITE_APP_NAME': JSON.stringify(manifest.name) },
  plugins: [
    vue(),
    {
      name: 'pwa-branding',
      // Vite copia los archivos de public sin sustituir variables de entorno.
      configureServer(server) {
        server.middlewares.use((req, res, next) => {
          if (req.url?.split('?')[0] !== server.config.base + fileName) return next();
          res.setHeader('Content-Type', 'application/manifest+json');
          res.end(source);
        });
      },
      generateBundle() {
        this.emitFile({ type: 'asset', fileName, source });
      },
    },
  ],
  server: {
    allowedHosts,
    port: 5175,
    proxy: {
      '/api': 'http://backend:8000',
    },
  },
  preview: {
    allowedHosts,
  },
});
