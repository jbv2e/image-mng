'use client'
import { useEffect, useState } from 'react'
// import { ImageList } from '@/app/components/image-mng/ImageList'
// import { ImageList } from '@/app/components/image-mng/ImageList'
import { Button } from '@/components/ui/button'

import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from '@/components/ui/resizable'
import { cn } from '@/lib/utils'
import ImageInfo from './components/Image-Info'
import { ImageList } from './components/Image-List'
import { ImageView } from './components/Image-View'
import type { ImageItem } from './types/image'

// type ImageItem = {
//   src: string
//   name: string
// }

const FALLBACK_ERROR = '이미지 목록을 불러오지 못했습니다.'

export default function ImageMng() {
  const [images, setImages] = useState<ImageItem[]>([]) // 이미지 목록 상태
  const [selectedImageIndex, setSelectedImageIndex] = useState<number>(0)
  const [selectedImage, setSelectedImage] = useState<string | null>(null) // 선택된 이미지 상태

  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let isCancelled = false

    const fetchImages = async () => {
      setIsLoading(true)
      setError(null)

      try {
        const response = await fetch('/api/images', { cache: 'no-store' })
        if (!response.ok) {
          throw new Error(`API responded with ${response.status}`)
        }

        const data: { images?: string[] } = await response.json()
        console.log(data)

        if (!isCancelled) {
          const imageItems =
            data.images?.map((src) => ({
              src,
              name: src.split('/').pop() ?? src,
            })) ?? []
          setImages(imageItems)
        }
      } catch (err) {
        if (!isCancelled) {
          const message = err instanceof Error ? err.message : FALLBACK_ERROR
          setError(message)
        }
      } finally {
        if (!isCancelled) {
          setIsLoading(false)
        }
      }
    }

    fetchImages()

    return () => {
      isCancelled = true
    }
  }, [])

  const onSelectImageList = (index: number) => {
    setSelectedImageIndex(index)
    console.log('Selected image src:', index, images[index].src)
  }

  const onSelectImageView = (index: number) => {
    setSelectedImageIndex(index)
    console.log('Selected image View src:', index, images[index].src)
  }

  const onDeleteImage = (index: number) => {
    const updatedImages = images.filter((_, i) => i !== index)
    setImages(updatedImages)
    setSelectedImageIndex(0)
  }

  return (
    <div className='flex h-full w-full'>
      {/* 리사이즈 그룹 */}
      <ResizablePanelGroup direction='horizontal' className=''>
        <ResizablePanel defaultSize={15} minSize={15} maxSize={40} className='items-center justify-center bg-muted/40'>
          <div className='w-full h-full flex flex-col gap-4'>
            {/* 왼쪽 패널 */}
            <ImageList onSelect={onSelectImageList} ImageItems={images} />
          </div>
        </ResizablePanel>
        {/* 스플리터 핸들 */}
        <ResizableHandle
          withHandle
          className={cn(
            'w-1 bg-border hover:bg-primary/40 cursor-col-resize transition-colors duration-150 ease-in-out',
          )}
        />
        {/* 메인 패널 */}
        <ResizablePanel className='flex-1 items-center justify-center bg-amber-100 '>
          <ImageView
            ImageItems={images}
            onSelect={onSelectImageView}
            selectedIndex={selectedImageIndex}
            onDelete={onDeleteImage}
          />
        </ResizablePanel>
        <ResizableHandle
          withHandle
          className={cn(
            'w-1 bg-border hover:bg-primary/40 cursor-col-resize transition-colors duration-150 ease-in-out',
          )}
        />
        <ResizablePanel
          className='items-center justify-center bg-amber-100 '
          defaultSize={15}
          minSize={15}
          maxSize={40}
        >
          <ImageInfo ImageItem={images[selectedImageIndex]} />
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  )
}
