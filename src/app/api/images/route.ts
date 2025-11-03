import { promises as fs } from 'node:fs'
import path from 'node:path'
import imageSize from 'image-size'
import type { ISizeCalculationResult } from 'image-size/types/interface'
import { NextResponse } from 'next/server'

const SUPPORTED_EXTENSIONS = /\.(png|jpe?g|gif|webp|svg)$/i

// export async function GET() {
//   try {
//     const imagesDir = path.join(process.cwd(), 'public', 'data', 'images')
//     const entries = await fs.readdir(imagesDir, { withFileTypes: true })

//     const images = entries
//       .filter((entry) => entry.isFile() && SUPPORTED_EXTENSIONS.test(entry.name))
//       .map((entry) => path.posix.join('/data/images', entry.name))
//       .sort()

//     return NextResponse.json({ images })
//   } catch (error) {
//     console.error('[api/images] Failed to read images', error)
//     return new NextResponse('Failed to load images', { status: 500 })
//   }
// }

export async function GET() {
  try {
    const imagesDir = path.join(process.cwd(), 'public', 'data', 'images')
    const entries = await fs.readdir(imagesDir, { withFileTypes: true })

    const images = []

    for (const entry of entries) {
      if (entry.isFile() && SUPPORTED_EXTENSIONS.test(entry.name)) {
        const imagePath = path.posix.join(imagesDir, entry.name)
        const buffer = await fs.readFile(imagePath)
        const size: ISizeCalculationResult = imageSize(buffer)

        images.push({
          name: entry.name,
          src: path.posix.join('/data/images', entry.name),
          width: size.width,
          height: size.height,
        })
      }
    }

    images.sort((a, b) => a.name.localeCompare(b.name))

    return NextResponse.json({ images })
  } catch (error) {
    console.error('[api/images] Failed to read images', error)
    return new NextResponse('Failed to load images', { status: 500 })
  }
}
