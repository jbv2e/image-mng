import { NextResponse } from 'next/server'
import { retoreTrashToImages } from '@/lib/server/imageStore'

type MoveRequestBody = {
  files?: unknown
}

// 요청 본문에서 전달된 파일 배열을 검증한다.
function validateFiles(value: unknown): string[] | null {
  if (!Array.isArray(value)) return null
  const prepared = value.filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
  return prepared.length === value.length ? prepared : null
}

// trash 폴더의 파일을 images로 복구시키는 POST 엔드포인트.
export async function POST(request: Request) {
  let body: MoveRequestBody

  try {
    body = (await request.json()) as MoveRequestBody
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  const files = validateFiles(body.files)
  if (!files || files.length === 0) {
    return NextResponse.json({ error: '`files` must be a non-empty array of file names' }, { status: 400 })
  }

  try {
    const result = await retoreTrashToImages(files)
    return NextResponse.json(result)
  } catch (error) {
    console.error('[api/images/move] Failed to move images to trash', error)
    return new NextResponse('Failed to move images', { status: 500 })
  }
}
