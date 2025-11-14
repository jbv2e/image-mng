import { NextResponse } from 'next/server'
import { listAllImages } from '@/lib/server/imageStore'

// images와 trash 폴더의 목록을 한 번에 반환하는 엔드포인트.
export async function GET() {
  try {
    const data = await listAllImages()
    return NextResponse.json(data)
  } catch (error) {
    console.error('[api/images/combined] Failed to read image collections', error)
    return new NextResponse('Failed to load combined images', { status: 500 })
  }
}
