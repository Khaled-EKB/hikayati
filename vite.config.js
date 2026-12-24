import { createHash } from 'node:crypto'
import { readFileSync, readdirSync } from 'node:fs'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

/** The public version: works from any folder of any host, without internet, and shows a picture when its link is shared. */
const web = (site) => ({
  name: 'hikayati-web',
  transformIndexHtml: () => [
    // The browser itself refuses to send anything a person writes to any other address.
    { tag: 'meta', attrs: { 'http-equiv': 'Content-Security-Policy', content: "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self' blob:; base-uri 'none'; form-action 'none'; object-src 'none'" }, injectTo: 'head-prepend' },
    ...[
    ['og:title', 'حكايتي My Story'], ['og:type', 'website'],
    ['og:description', 'دفتر مهامك اليومية وأهداف سنتك، محفوظ على جهازك وحدك. A notebook for your days and your year, kept only on your device.'],
    ...(site ? [['og:url', site], ['og:image', new URL('share.png', site).href], ['og:image:width', '1200'], ['og:image:height', '630']] : []),
    ].map(([property, content]) => ({ tag: 'meta', attrs: { property, content }, injectTo: 'head' })),
  ],
  generateBundle(_, bundle) {
    const kept = readdirSync('public').filter((f) => /\.(png|webmanifest)$/.test(f) && f !== 'share.png')
    const files = ['./', ...Object.keys(bundle).filter((f) => /\.(js|css|woff2|glb)$/.test(f)), ...kept]
    const version = createHash('sha256').update(files.join()).update(readFileSync('index.html')).update(readFileSync('src/sw.js')).digest('hex').slice(0, 12)
    this.emitFile({ type: 'asset', fileName: 'sw.js', source: readFileSync('src/sw.js', 'utf8').replace('__VERSION__', version).replace('__FILES__', JSON.stringify(files)) })
  },
})

// SITE_URL: the address the public version will have, such as https://name.github.io/hikayati/
export default defineConfig(({ mode }) => ({
  base: mode === 'web' ? './' : '/',
  plugins: [react(), mode === 'web' && web(process.env.SITE_URL)],
  server: { host: '127.0.0.1', proxy: { '/api': 'http://127.0.0.1:4870' } },
}))
