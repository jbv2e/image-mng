import { z } from 'zod'

export const ImageItemSchema = z.object({
  src: z.string(),
  name: z.string(),
  width: z.number(),
  height: z.number(),
  folder: z.enum(['images', 'trash']).default('images'),
})

export type ImageItem = z.infer<typeof ImageItemSchema>

export const ImagesResponseSchema = z.object({
  images: z.array(ImageItemSchema),
})

export type ImagesResponse = z.infer<typeof ImagesResponseSchema>

export const ImageCollectionResponseSchema = z.object({
  images: z.array(ImageItemSchema),
  trash: z.array(ImageItemSchema),
  combined: z.array(ImageItemSchema),
})

export type ImageCollectionResponse = z.infer<typeof ImageCollectionResponseSchema>

// export type ImageItem = {
//   src: string
//   name: string
//   width?: number
//   height?: number
// }

// export type ImagesResponse = {
//   images: ImageItem[]
// }
