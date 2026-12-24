import { defineConfig, loadEnv, type Plugin } from 'vite'
import { viteStaticCopy } from 'vite-plugin-static-copy'
import preact from '@preact/preset-vite'
import { visualizer } from "rollup-plugin-visualizer";


const cesiumSource = "node_modules/cesium/Build/Cesium";
const cesiumBaseUrl = "cesiumStatic";

// Adds the Google Analytics tag to index.html, only when VITE_GA_ID is set.
// Private (headnode) installs are built without it.
function googleAnalytics(id: string | undefined): Plugin {
  return {
    name: 'google-analytics',
    transformIndexHtml() {
      if (!id) return [];
      return [
        {
          tag: 'script',
          attrs: { async: true, src: `https://www.googletagmanager.com/gtag/js?id=${id}` },
          injectTo: 'head',
        },
        {
          tag: 'script',
          children: [
            'window.dataLayer = window.dataLayer || [];',
            'function gtag(){dataLayer.push(arguments);}',
            "gtag('js', new Date());",
            `gtag('config', '${id}');`,
          ].join('\n'),
          injectTo: 'head',
        },
      ];
    },
  };
}

export default defineConfig(({ mode }) => ({
  base: './',
  optimizeDeps: {
    // Only scan the app entry for deps. Without this Vite defaults to globbing
    // "**/*.html", which includes self-contained files in public/ (e.g.
    // building.html) that rely on browser import maps + CDN bare imports and
    // would otherwise fail to resolve (three, three/addons/...).
    entries: ['index.html'],
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          cesium: ['cesium']
        },
      },
    }
  },
  plugins: [
    preact(),
    googleAnalytics(loadEnv(mode, '.').VITE_GA_ID),
    visualizer(),
    viteStaticCopy({
      targets: [
        { src: `${cesiumSource}/ThirdParty`, dest: cesiumBaseUrl },
        { src: `${cesiumSource}/Workers`, dest: cesiumBaseUrl },
        { src: `${cesiumSource}/Assets`, dest: cesiumBaseUrl },
        { src: `${cesiumSource}/Widgets`, dest: cesiumBaseUrl },
      ],
    }),
  ],
  define: {
    CESIUM_BASE_URL: JSON.stringify(cesiumBaseUrl),
  },
}))
