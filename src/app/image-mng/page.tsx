'use client'
import { useCallback, useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from '@/components/ui/resizable'
import { cn } from '@/lib/utils'
import ImageInfo from './components/Image-Info'
import { ImageList } from './components/Image-List'
import { ImageView } from './components/Image-View'
import { type ImageItem, ImagesResponseSchema } from './types/image'

const FALLBACK_ERROR = '?��?지 목록??불러?��? 못했?�니??'

export default function ImageMng() {
  const [images, setImages] = useState<ImageItem[]>([])
  const [selectedImageIndex, setSelectedImageIndex] = useState<number>(0)
  const [selectedImage, setSelectedImage] = useState<string | null>(null)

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

        const data = await response.json()

        // 타입 검증
        const parsed = ImagesResponseSchema.safeParse(data)
        if (!parsed.success) {
          throw new Error('Invalid data format from API')
        }

        // console.log(parsed)

        if (!isCancelled) {
          // const imageItems =
          // parsed.data.images.map
          // .map((src: unknown) => ({
          //   src,
          //   name: src.split('/').pop() ?? src,
          // })) ?? []
          setImages(parsed.data.images)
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

  const onSelectImageList = useCallback((index: number) => {
    setSelectedImageIndex(index)
    // console.log(`list select : ${index}`)
    // console.log('Selected image src:', index, images[index].src)
  }, [])

  const onSelectImageView = useCallback((index: number) => {
    setSelectedImageIndex(index)
    // console.log(index)
    // console.log('Selected image View src:', index, images[index].src)
  }, [])

  const onDeleteImage = useCallback(
    (index: number) => {
      const updatedImages = images.filter((_, i) => i !== index)
      setImages(updatedImages)
      setSelectedImageIndex(0)
    },
    [images],
  )

  return (
    <div className='flex h-full w-full'>
      <ResizablePanelGroup direction='horizontal' className=''>
        <ResizablePanel defaultSize={15} minSize={15} maxSize={40} className='items-center justify-center bg-muted/40'>
          <div className='w-full h-full flex flex-col gap-4'>
            <ImageList onSelect={onSelectImageList} ImageItems={images} selectedIndex={selectedImageIndex} />
          </div>
        </ResizablePanel>
        <ResizableHandle
          withHandle
          className={cn(
            'w-1 bg-border hover:bg-primary/40 cursor-col-resize transition-colors duration-150 ease-in-out',
          )}
        />
        <ResizablePanel className='flex-1 items-center justify-center bg-amber-100 '>
          <ImageView
            ImageItems={images}
            onSelect={onSelectImageView}
            selectedIndex={selectedImageIndex}
            onDelete={onDeleteImage}
            autoFocus={false}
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
