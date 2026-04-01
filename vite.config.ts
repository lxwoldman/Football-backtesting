import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs/promises';
import path from 'path';
import { defineConfig, loadEnv, Plugin } from 'vite';

const PRESETS_FILE = path.resolve(__dirname, 'data/strategy-presets.json');

async function ensurePresetsFile() {
  await fs.mkdir(path.dirname(PRESETS_FILE), { recursive: true });
  try {
    await fs.access(PRESETS_FILE);
  } catch {
    await fs.writeFile(PRESETS_FILE, '[]\n', 'utf-8');
  }
}

async function readPresets() {
  await ensurePresetsFile();
  const raw = await fs.readFile(PRESETS_FILE, 'utf-8');
  const parsed = JSON.parse(raw);
  return Array.isArray(parsed) ? parsed : [];
}

async function writePresets(presets: unknown[]) {
  await ensurePresetsFile();
  await fs.writeFile(PRESETS_FILE, `${JSON.stringify(presets, null, 2)}\n`, 'utf-8');
}

function sendJson(res: any, statusCode: number, payload: unknown) {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(payload));
}

async function readBody(req: any) {
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  const body = Buffer.concat(chunks).toString('utf-8');
  return body ? JSON.parse(body) : {};
}

function strategyPresetsApiPlugin(): Plugin {
  return {
    name: 'strategy-presets-api',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (!req.url?.startsWith('/api/strategy-presets')) {
          next();
          return;
        }

        const pathname = new URL(req.url, 'http://127.0.0.1').pathname;
        const segments = pathname.split('/').filter(Boolean);
        const presetId = segments[2] ?? null;

        try {
          if (req.method === 'GET' && pathname === '/api/strategy-presets') {
            sendJson(res, 200, await readPresets());
            return;
          }

          if (req.method === 'POST' && pathname === '/api/strategy-presets') {
            const body = await readBody(req);
            const now = new Date().toISOString();
            const presets = await readPresets();
            const preset = {
              id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
              name: String(body.name || '未命名方案'),
              config: body.config ?? {},
              createdAt: now,
              updatedAt: now,
            };
            presets.push(preset);
            await writePresets(presets);
            sendJson(res, 201, preset);
            return;
          }

          if (req.method === 'PUT' && presetId) {
            const body = await readBody(req);
            const presets = await readPresets();
            const index = presets.findIndex((preset: any) => preset.id === presetId);

            if (index === -1) {
              sendJson(res, 404, { error: 'Preset not found' });
              return;
            }

            const updated = {
              ...presets[index],
              name: String(body.name || presets[index].name),
              config: body.config ?? presets[index].config,
              updatedAt: new Date().toISOString(),
            };

            presets[index] = updated;
            await writePresets(presets);
            sendJson(res, 200, updated);
            return;
          }

          if (req.method === 'DELETE' && presetId) {
            const presets = await readPresets();
            const nextPresets = presets.filter((preset: any) => preset.id !== presetId);
            await writePresets(nextPresets);
            sendJson(res, 200, { success: true });
            return;
          }

          sendJson(res, 405, { error: 'Method not allowed' });
        } catch (error) {
          console.error('Strategy presets API error:', error);
          sendJson(res, 500, { error: 'Internal server error' });
        }
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '');
  return {
    plugins: [strategyPresetsApiPlugin(), react(), tailwindcss()],
    define: {
      'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY),
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
    },
  };
});
