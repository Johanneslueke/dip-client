/// <reference types="vitest" />

import { defineConfig } from 'vite';
import analog, { PrerenderContentFile } from '@analogjs/platform';
import { PrerenderRoute } from '@analogjs/platform/prerender/types';
import tailwindcss from '@tailwindcss/vite';
import mermaid from 'mermaid';

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  build: {
    target: ['es2022'],
  },
  resolve: {
    mainFields: ['module'],
  },
  plugins: [
    analog({
      ssr: false,
      static: false,

      content: {
        highlighter: 'shiki',
        markedOptions: {
          mangle: false,
        },
        shikiOptions: {
          highlight: {
            theme: 'everforest-light'
          },
          highlighter: {
            // add more languages
            additionalLangs: ['sql', 'mermaid'],

            langs: [
              "json",
              "ts",
              "tsx",
              "js",
              "jsx",
              "html",
              "css",
              "angular-html",
              "angular-ts",
              'sql'
            ],
          },
        }

      },
      prerender: {
        routes: [
          {
            route: '/gesetzgebung',

          },
          {
            route: '/aktivitaeten',
          },
          { route: '/vorgaenge' },
          {
            contentDir: 'src/content/documentation',
            transform: (file: PrerenderContentFile) => {
              console.log('Prerendering documentation file:', file.path);
              // do not include files marked as draft in frontmatter
              if (file.attributes['draft']) {
                return false;
              }
              // use the slug from frontmatter if defined, otherwise use the files basename
              const slug = file.attributes['slug'] || file.name;
              console.log(`Prerendering documentation page: /documentation/${slug}`);
              return `/documentation/${slug}`;
            }
          },
        ],
        postRenderingHooks: [
          async (routes: PrerenderRoute) => {
            console.log(`Prerendered route: ${routes.route}`);

          }
        ]
      },
    }),
    tailwindcss()
  ],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['src/test-setup.ts'],
    include: ['**/*.spec.ts'],
    reporters: ['default'],
  },
}));
