import { NextResponse } from 'next/server'
import { listFolderImages } from '@/lib/server/imageStore'

// images 폴더의 이미지 메타데이터를 조회하는 기본 GET 엔드포인트.
export async function GET() {
  try {
    const images = await listFolderImages('images')
    return NextResponse.json({ images })
  } catch (error) {
    console.error('[api/images] Failed to read images', error)
    return new NextResponse('Failed to load images', { status: 500 })
  }
}
