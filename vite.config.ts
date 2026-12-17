import { Readable } from 'node:stream'
import { defineConfig, type Plugin } from 'vite'
import worker from './src/api/worker.ts'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Run the same request handler during Vite development. Wrangler supplies the real
// binding in preview and production. Local Vite shares a single minute counter.
function productsApi(): Plugin {
  return {
    name: 'labs-products-api',
    configureServer(server) {
      let minute = 0
      let count = 0
      const PRODUCTS_LIMIT = {
        async limit() {
          const now = Math.floor(Date.now() / 60000)
          if (minute !== now) { minute = now; count = 0 }
          return { success: ++count <= 90 }
        },
      }
      server.middlewares.use(async (req, res, next) => {
        if (!req.url || !/^\/api(?:[/?]|$)/.test(req.url)) return next()
        try {
          const headers = new Headers()
          for (let i = 0; i < req.rawHeaders.length; i += 2) headers.append(req.rawHeaders[i]!, req.rawHeaders[i + 1]!)
          const init = {
            method: req.method, headers, duplex: 'half',
            body: req.method === 'POST' || req.method === 'PATCH' ? Readable.toWeb(req) as ReadableStream<Uint8Array> : undefined,
          }
          const request = new Request('http://' + req.headers.host + req.url, init)
          const response = await worker.fetch(request, { PRODUCTS_LIMIT })
          res.writeHead(response.status, Object.fromEntries(response.headers))
          res.end(await response.text())
        } catch (error) { next(error) }
      })
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), productsApi()],
  build: { license: { fileName: 'third-party-notices.txt' } },
})
