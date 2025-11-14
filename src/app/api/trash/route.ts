import { NextResponse } from 'next/server'
import { emptyTrash, listFolderImages } from '@/lib/server/imageStore'

// trash 폴더의 이미지 목록을 반환한다.
export async function GET() {
  try {
    const images = await listFolderImages('trash')
    return NextResponse.json({ images })
  } catch (error) {
    console.error('[api/trash] Failed to read trash images', error)
    return new NextResponse('Failed to load trash images', { status: 500 })
  }
}

// trash 폴더의 파일을 모두 삭제한다.
export async function DELETE() {
  try {
    const result = await emptyTrash()
    return NextResponse.json(result)
  } catch (error) {
    console.error('[api/trash] Failed to empty trash', error)
    return new NextResponse('Failed to empty trash', { status: 500 })
  }
}
