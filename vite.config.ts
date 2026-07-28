import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

export default defineConfig({
  plugins: [
    vue(),
    {
      name: 'file-protocol-fix',
      apply: 'build',
      transformIndexHtml(html) {
        return html
          .replace(/\s+crossorigin(?=[>\s])/g, '')
          .replace(/\s+type="module"/g, ' defer')
          .replace('type="module"', 'defer')
      },
      enforce: 'post' as const
    }
  ],

  base: './',

  resolve: {
    alias: {
      'vue': 'vue/dist/vue.esm-bundler.js',
      '~': path.resolve(__dirname, 'app'),
      '@': path.resolve(__dirname, 'app')
    }
  },

  esbuild: {
    drop: ['console', 'debugger'],
    legalComments: 'none'
  },

  build: {
    outDir: 'dist',
    target: 'esnext',
    assetsDir: 'assets',
    sourcemap: false,
    reportCompressedSize: false,
    rollupOptions: {
      output: {
        format: 'iife',
        inlineDynamicImports: true
      }
    }
  }
})
