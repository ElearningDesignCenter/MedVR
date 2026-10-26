/**
 * sanity.config.ts
 *
 * Main Sanity Studio configuration for MedVR Education.
 * This file is used when running the Studio via:
 *   npx sanity dev          (local Studio at localhost:3333)
 *   npx sanity deploy       (hosted Studio at your-project.sanity.studio)
 */

import { defineConfig } from 'sanity'
import { structureTool } from 'sanity/structure'
import { schemaTypes } from './schemaTypes'

export default defineConfig({
  name:      'medvr-education',
  title:     'MedVR Education',
  projectId: 'u9uvx879',
  dataset:   'production',

  plugins: [
    structureTool({
      // Custom sidebar structure - groups content by section
      structure: (S) =>
        S.list()
          .title('Content')
          .items([
            S.listItem()
              .title('Blog Posts')
              .icon(() => '📝')
              .child(S.documentTypeList('post').title('Blog Posts')),

            S.listItem()
              .title('Authors')
              .icon(() => '✍️')
              .child(S.documentTypeList('author').title('Authors')),

            S.listItem()
              .title('Categories')
              .icon(() => '🏷️')
              .child(S.documentTypeList('category').title('Categories')),

            S.divider(),

            S.listItem()
              .title('AI Humans')
              .icon(() => '🤖')
              .child(S.documentTypeList('aiHuman').title('AI Humans')),
          ]),
    }),
    // visionTool - uncomment when @sanity/vision is installable with your React version
    // visionTool(),
  ],

  schema: {
    types: schemaTypes,
  },
})