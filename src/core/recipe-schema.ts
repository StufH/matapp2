import { z } from 'zod'
import { CATEGORIES, MAIN_PROTEINS, UNITS } from './recipe-rules'

export const IngredientInput = z
  .object({
    foodId: z.string().min(1),
    qty: z.number().positive().max(5000),
    unit: z.enum(UNITS as [string, ...string[]]),
    note: z.string().max(80).optional(),
  })
  .strict()

export const LibraryRecipeInput = z
  .object({
    id: z.string().regex(/^[a-z0-9-]{3,60}$/),
    title: z.string().min(3).max(80),
    category: z.enum(CATEGORIES as [string, ...string[]]),
    mainProtein: z.enum(MAIN_PROTEINS as [string, ...string[]]),
    minutes: z.number().int().min(2).max(240),
    servings: z.number().int().min(1).max(8),
    tags: z.array(z.string().min(1).max(30)).max(6),
    ingredients: z.array(IngredientInput).min(2).max(20),
    steps: z.array(z.string().min(5).max(400)).min(2).max(15),
  })
  .strict()

export const RecipeFile = z.array(LibraryRecipeInput)
