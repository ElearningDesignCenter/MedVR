/**
 * sanity/schemaTypes/index.ts
 *
 * Registers all document and object types with the Sanity Studio.
 * Import order controls the sidebar grouping in the Studio UI.
 */

import { post }     from './post'
import { author }   from './author'
import { category } from './category'
import { aiHuman }  from './aiHuman'

export const schemaTypes = [
  // Blog
  post,
  author,
  category,

  // AI Humans
  aiHuman,
]
