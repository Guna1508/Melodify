/**
 * Local development only: runs the files in supabase/functions inside the Vite dev server,
 * so uploads work on localhost without deploying. Secrets come from .env on this machine
 * and are never sent to the browser. A deployed site still needs the Edge Functions.
 */

import { readFile } from 'fs/promises'
import path from 'path'
import { createClient } from '@supabase/supabase-js'
import { loadEnv, transformWithEsbuild, type Plugin } from 'vite'

const FUNCTIONS = ['signed-upload', 'cloudinary-delete']
type Handler = (request: Request) => Promise<Response>

async function loadHandler(file: string, vars: Record<string, string | undefined>): Promise<Handler> {
  const { code } = await transformWithEsbuild(await readFile(file, 'utf8'), file)
  let handler: Handler | undefined
  const Deno = { env: { get: (key: string) => vars[key] }, serve: (h: Handler) => (handler = h) }
  // The only import in these files is supabase-js from a web address; pass it in instead
  new Function('Deno', 'createClient', code.replace(/^import .*$/gm, ''))(Deno, createClient)
  return handler!
}

export function devFunctions(): Plugin {
  return {
    name: 'dev-functions',
    apply: 'serve',
    configureServer(server) {
      const env = loadEnv(server.config.mode, server.config.root, '')
      const vars = {
        ...env,
        SUPABASE_URL: env.VITE_SUPABASE_URL,
        SUPABASE_ANON_KEY: env.VITE_SUPABASE_ANON_KEY,
        CLOUDINARY_CLOUD_NAME: env.CLOUDINARY_CLOUD_NAME || env.VITE_CLOUDINARY_CLOUD_NAME,
      }

      server.middlewares.use('/dev-functions/', async (req, res) => {
        const name = (req.url ?? '').slice(1).split('?')[0]
        const reply = (status: number, body: string) => {
          res.statusCode = status
          res.setHeader('Content-Type', 'application/json')
          res.end(body)
        }
        if (!FUNCTIONS.includes(name) || req.method !== 'POST') return reply(404, '{"error":"Not found"}')

        try {
          const file = path.join(server.config.root, 'supabase/functions', name, 'index.ts')
          const handler = await loadHandler(file, vars)
          const chunks: Buffer[] = []
          for await (const chunk of req) chunks.push(chunk as Buffer)
          const response = await handler(
            new Request('http://localhost/', {
              method: 'POST',
              headers: { Authorization: req.headers.authorization ?? '', 'Content-Type': 'application/json' },
              body: Buffer.concat(chunks).toString(),
            })
          )
          reply(response.status, await response.text())
        } catch (error) {
          server.config.logger.error(`dev function ${name}: ${error}`)
          reply(500, '{"error":"Local upload signing failed. See the dev server terminal."}')
        }
      })
    },
  }
}
