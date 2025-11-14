import { promises as fs } from 'node:fs'
import path from 'node:path'
import imageSize from 'image-size'
import type { ISizeCalculationResult } from 'image-size/types/interface'

const DATA_ROOT = path.join(process.cwd(), 'public', 'data')
const DIRECTORY_MAP = {
  images: path.join(DATA_ROOT, 'images'),
  trash: path.join(DATA_ROOT, 'trash'),
} as const

export type ImageFolder = keyof typeof DIRECTORY_MAP

export type ImageMeta = {
  name: string
  src: string
  width: number
  height: number
  folder: ImageFolder
}

const SUPPORTED_EXTENSIONS = /\.(png|jpe?g|gif|webp|svg)$/i

// 지정한 폴더가 존재하지 않으면 생성하여 파일 시스템 구조를 보장한다.
async function ensureFolder(folder: ImageFolder) {
  await fs.mkdir(DIRECTORY_MAP[folder], { recursive: true })
}

// 단일 이미지 파일을 읽어 메타데이터(width, height 등)를 계산하고 반환한다.
async function readImageMeta(folder: ImageFolder, fileName: string): Promise<ImageMeta | null> {
  const filePath = path.join(DIRECTORY_MAP[folder], fileName)
  try {
    const buffer = await fs.readFile(filePath)
    const size: ISizeCalculationResult = imageSize(buffer)

    return {
      name: fileName,
      src: path.posix.join('/data', folder, fileName),
      width: size.width ?? 0,
      height: size.height ?? 0,
      folder,
    }
  } catch (error) {
    console.error(`[imageStore] Failed to read metadata for ${fileName} in ${folder}`, error)
    return null
  }
}

// 특정 폴더(images 또는 trash)에 존재하는 이미지 목록과 메타데이터를 정렬하여 반환한다.
export async function listFolderImages(folder: ImageFolder): Promise<ImageMeta[]> {
  await ensureFolder(folder)
  const entries = await fs.readdir(DIRECTORY_MAP[folder], { withFileTypes: true })

  const images: ImageMeta[] = []

  for (const entry of entries) {
    if (!entry.isFile() || !SUPPORTED_EXTENSIONS.test(entry.name)) {
      continue
    }

    const meta = await readImageMeta(folder, entry.name)
    if (meta) {
      images.push(meta)
    }
  }

  return images.sort((a, b) => a.name.localeCompare(b.name))
}

// images와 trash 폴더를 동시에 읽어 목록과 통합 배열을 생성한다.
export async function listAllImages() {
  const [images, trash] = await Promise.all([listFolderImages('images'), listFolderImages('trash')])
  return {
    images,
    trash,
    combined: [...images, ...trash].sort((a, b) => {
      if (a.folder === b.folder) {
        return a.name.localeCompare(b.name)
      }
      return a.folder.localeCompare(b.folder)
    }),
  }
}

// 전달된 파일 이름 배열을 검증한 뒤 images 폴더에서 trash 폴더로 이동한다.
export async function moveImagesToTrash(fileNames: string[]) {
  await ensureFolder('images')
  await ensureFolder('trash')

  const sanitized = Array.from(
    new Set(
      fileNames.map((name) => path.basename(name)).filter((name) => Boolean(name) && SUPPORTED_EXTENSIONS.test(name)),
    ),
  )

  const moved: string[] = []
  const missing: string[] = []

  for (const fileName of sanitized) {
    const sourcePath = path.join(DIRECTORY_MAP.images, fileName)
    const targetPath = path.join(DIRECTORY_MAP.trash, fileName)

    try {
      await fs.access(sourcePath)
    } catch {
      missing.push(fileName)
      continue
    }

    try {
      await fs.rm(targetPath, { force: true })
      await fs.rename(sourcePath, targetPath)
      moved.push(fileName)
    } catch (error) {
      console.error(`[imageStore] Failed to move ${fileName} to trash`, error)
      missing.push(fileName)
    }
  }

  return { moved, missing, requested: sanitized }
}

// trash 폴더의 모든 파일을 삭제하고 삭제된 개수를 반환한다.
export async function emptyTrash() {
  await ensureFolder('trash')

  const entries = await fs.readdir(DIRECTORY_MAP.trash, { withFileTypes: true })
  let deleted = 0

  for (const entry of entries) {
    if (!entry.isFile()) continue
    const filePath = path.join(DIRECTORY_MAP.trash, entry.name)
    try {
      await fs.unlink(filePath)
      deleted += 1
    } catch (error) {
      console.error(`[imageStore] Failed to delete ${entry.name} from trash`, error)
    }
  }

  return { deleted }
}

// 전달된 파일 이름 배열을 검증한 뒤 images 폴더에서 trash 폴더로 이동한다.
export async function retoreTrashToImages(fileNames: string[]) {
  await ensureFolder('images')
  await ensureFolder('trash')

  const sanitized = Array.from(
    new Set(
      fileNames.map((name) => path.basename(name)).filter((name) => Boolean(name) && SUPPORTED_EXTENSIONS.test(name)),
    ),
  )

  const moved: string[] = []
  const missing: string[] = []

  for (const fileName of sanitized) {
    const sourcePath = path.join(DIRECTORY_MAP.trash, fileName)
    const targetPath = path.join(DIRECTORY_MAP.images, fileName)

    try {
      await fs.access(sourcePath)
    } catch {
      missing.push(fileName)
      continue
    }

    try {
      await fs.rm(targetPath, { force: true })
      await fs.rename(sourcePath, targetPath)
      moved.push(fileName)
    } catch (error) {
      console.error(`[imageStore] Failed to restore ${fileName} to images`, error)
      missing.push(fileName)
    }
  }

  return { moved, missing, requested: sanitized }
}

export { SUPPORTED_EXTENSIONS }
