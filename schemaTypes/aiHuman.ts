/**
 * sanity/schemaTypes/aiHuman.ts
 * AI Human virtual patient / persona card.
 * Powers the /ai-humans page solution cards.
 */

import { defineField, defineType } from 'sanity'

export const aiHuman = defineType({
  name: 'aiHuman',
  title: 'AI Human',
  type: 'document',
  icon: () => '🤖',
  fields: [
    /* ── Identity ───────────────────────────────────────────── */
    defineField({
      name: 'name',
      title: 'Name',
      type: 'string',
      description: 'e.g. "Maria" or "Dr. Chen"',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      options: { source: 'name', maxLength: 96 },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'specialty',
      title: 'Clinical Specialty',
      type: 'string',
      description: 'e.g. "Emergency", "Mental Health", "Perinatal"',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'persona',
      title: 'Persona Description',
      type: 'text',
      rows: 3,
      description: 'Short description of this AI Human - who they are and what scenario they represent.',
      validation: (Rule) => Rule.required().max(300),
    }),

    /* ── Media ──────────────────────────────────────────────── */
    defineField({
      name: 'image',
      title: 'Portrait Image',
      type: 'image',
      options: { hotspot: true },
      fields: [
        defineField({
          name: 'alt',
          title: 'Alt Text',
          type: 'string',
        }),
      ],
      validation: (Rule) => Rule.required(),
    }),

    /* ── Use Cases ──────────────────────────────────────────── */
    defineField({
      name: 'useCases',
      title: 'Use Cases',
      type: 'array',
      of: [{ type: 'string' }],
      description: 'List of learning objectives or use cases for this AI Human.',
      options: { layout: 'tags' },
    }),

    /* ── Display options ────────────────────────────────────── */
    defineField({
      name: 'badge',
      title: 'Badge Label',
      type: 'string',
      description: 'Optional badge shown on the card - e.g. "NEW", "FEATURED", "POPULAR"',
    }),
    defineField({
      name: 'featured',
      title: 'Featured',
      type: 'boolean',
      description: 'Show on homepage / hero sections.',
      initialValue: false,
    }),
    defineField({
      name: 'order',
      title: 'Sort Order',
      type: 'number',
      description: 'Lower numbers appear first. Set to control display order.',
      initialValue: 99,
    }),
  ],

  orderings: [
    {
      title: 'Sort Order',
      name: 'orderAsc',
      by: [{ field: 'order', direction: 'asc' }],
    },
    {
      title: 'Specialty A–Z',
      name: 'specialtyAsc',
      by: [{ field: 'specialty', direction: 'asc' }],
    },
  ],

  preview: {
    select: {
      title:    'name',
      subtitle: 'specialty',
      media:    'image',
      badge:    'badge',
      featured: 'featured',
    },
    prepare({ title, subtitle, media, badge, featured }) {
      const tags = [badge, featured ? '⭐ Featured' : null].filter(Boolean).join(' · ')
      return { title, subtitle: tags ? `${subtitle} · ${tags}` : subtitle, media }
    },
  },
})
