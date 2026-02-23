import { defineConfig, type Plugin, loadEnv } from 'vite'
import path from 'path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'

function apiServerPlugin(): Plugin {
  let expressApp: ReturnType<typeof import("express")["default"]> | null = null;

  return {
    name: 'api-server',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (!req.url?.startsWith('/api')) return next();

        if (!expressApp) {
          try {
            const { createApp } = await server.ssrLoadModule('/server/app.ts');
            expressApp = createApp();
            console.log('[api] Backend API loaded');
          } catch (err) {
            console.error('[api] Failed to load backend:', err);
            res.statusCode = 500;
            res.end(JSON.stringify({ error: 'Backend failed to load' }));
            return;
          }
        }

        expressApp!(req as any, res as any, next);
      });

      server.watcher.on('change', (file) => {
        if (file.replace(/\\/g, '/').includes('server/')) {
          expressApp = null;
          console.log('[api] Backend reloaded');
        }
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  Object.assign(process.env, env);

  return {
    plugins: [
      react(),
      tailwindcss(),
      apiServerPlugin(),
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },
    assetsInclude: ['**/*.svg', '**/*.csv'],
    server: {
      warmup: {
        clientFiles: [
          './src/app/pages/Today.tsx',
          './src/app/pages/ProjectInput.tsx',
          './src/app/pages/Progress.tsx',
        ],
      },
    },
    build: {
      target: 'esnext',
      rollupOptions: {
        output: {
          manualChunks: {
            'vendor-react': ['react', 'react-dom', 'react-router'],
            'vendor-motion': ['motion'],
            'vendor-charts': ['recharts'],
          },
        },
      },
    },
  };
});
