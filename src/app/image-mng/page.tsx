'use client'

import { on } from 'node:events'
import { MinusIcon, PlusIcon } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { Button } from '@/components/ui/button'
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from '@/components/ui/resizable'
import { cn } from '@/lib/utils'
import ImageInfo from './components/Image-Info'
import { ImageList } from './components/Image-List'
import ImageListSelect from './components/Image-List-Select'
import { ImageView } from './components/Image-View'
import {
  type ImageCollectionResponse,
  ImageCollectionResponseSchema,
  type ImageItem,
  ImagesResponseSchema,
} from './types/image'

const FALLBACK_ERROR = '?��?지 목록??불러?��? 못했?�니??'

export default function ImageMng() {
  const [images, setImages] = useState<ImageItem[]>([])
  const [trash, setTrash] = useState<ImageItem[]>([])
  const [selectedImageIndex, setSelectedImageIndex] = useState<number>(0)
  const [listOpenState, setListOpenState] = useState<'images' | 'trash' | ''>('images')
  const [selectedTrashIndex, setSelectedTrashIndex] = useState<number>(0)
  const [selectedImage, setSelectedImage] = useState<ImageItem | null>(null)

  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchAllImages = useCallback(async () => {
    let isCancelled = false

    setIsLoading(true)
    setError(null)
    try {
      const response = await fetch('/api/images/combined', { cache: 'no-store' })

      if (!response.ok) {
        throw new Error(`API responded with ${response.status}`)
      }

      const data = await response.json()
      // console.log(data)
      // 타입 검증
      const parsed = ImageCollectionResponseSchema.safeParse(data)
      if (!parsed.success) {
        console.log('Failed to parse API response', parsed.error)
        throw new Error('Invalid data format from API')
      }

      if (!isCancelled) {
        // console.log(parsed.data.images)
        setImages(parsed.data.images)
        setTrash(parsed.data.trash)

        if (parsed.data.images.length > 0) {
          setSelectedImageIndex(0)
          setSelectedImage(parsed.data.images[0])
          // 아코디언 확장
          setListOpenState('images')
        } else if (parsed.data.trash.length > 0) {
          setSelectedTrashIndex(0)
          setSelectedImage(parsed.data.trash[0])
          setListOpenState('trash')
        }
      }

      return () => {
        isCancelled = true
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
  }, [])

  const listOpenStateChange = useCallback((state: 'images' | 'trash' | '') => {
    setListOpenState(state)
  }, [])

  useEffect(() => {
    fetchAllImages()
  }, [fetchAllImages])

  const onSelectImage = useCallback(
    (index: number) => {
      setSelectedImageIndex(index)
      setSelectedImage(images[index])
    },
    [images],
  )

  const onSelectTrash = useCallback(
    (index: number) => {
      setSelectedTrashIndex(index)
      setSelectedImage(trash[index])
    },
    [trash],
  )

  // 이미지 리스트에서 선택 이미지 변경
  const onSelectImageList = useCallback(
    (index: number, imageType: string) => {
      if (imageType === 'images') {
        onSelectImage(index)
      } else if (imageType === 'trash') {
        onSelectTrash(index)
      }
      // setSelectedImageIndex(index)
      // console.log(`list select : ${index}`)
      // console.log('Selected image src:', index, images[index].src)
    },
    [onSelectImage, onSelectTrash],
  )

  // 이미지 뷰에서 이전 이미지로 변경
  const onPervImageView = useCallback(
    (image: ImageItem) => {
      if (image.folder === 'images') {
        const newIndex = (selectedImageIndex - 1 + images.length) % images.length
        onSelectImage(newIndex)
      } else if (image.folder === 'trash') {
        const newIndex = (selectedTrashIndex - 1 + trash.length) % trash.length
        onSelectTrash(newIndex)
      }
    },
    [onSelectImage, onSelectTrash, selectedImageIndex, selectedTrashIndex, images, trash],
  )

  // 이미지 뷰에서 다음 이미지로 변경
  const onNextImageView = useCallback(
    (image: ImageItem) => {
      if (image.folder === 'images') {
        const newIndex = (selectedImageIndex + 1) % images.length
        // setSelectedImageIndex(newIndex)
        onSelectImage(newIndex)
        // setSelectedImageIndex((prev) => (prev + 1) % images.length)
      } else if (image.folder === 'trash') {
        const newIndex = (selectedTrashIndex + 1) % trash.length
        // setSelectedTrashIndex(newIndex)
        onSelectTrash(newIndex)
      }
    },
    [onSelectImage, onSelectTrash, selectedImageIndex, selectedTrashIndex, images, trash],
  )

  // 이미지뷰에서 인덱스 변경
  const onIndexChangeView = useCallback(
    (image: ImageItem, act: string) => {
      if (act === 'prev') {
        onPervImageView(image)
      } else if (act === 'next') {
        onNextImageView(image)
      }
    },
    [onPervImageView, onNextImageView],
  )

  const onDeleteImage = useCallback(
    (image: ImageItem) => {
      ;(async () => {
        try {
          const response = await fetch('/api/images/move', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ files: [image.name] }),
          })

          if (!response.ok) {
            throw new Error(`API responded with ${response.status}`)
          }

          setImages((prev) => {
            const filtered = prev.filter((i) => i.name !== image.name)
            const nextIndex = filtered.length === 0 ? 0 : Math.min(selectedImageIndex, filtered.length - 1)
            setSelectedImageIndex(nextIndex)
            setSelectedImage(filtered[nextIndex] ?? null)
            return filtered
          })

          setTrash((prev) => {
            if (prev.some((i) => i.name === image.name)) {
              return prev
            }

            const movedImage: ImageItem = {
              ...image,
              folder: 'trash',
              src: image.src.replace('/data/images/', '/data/trash/'),
            }

            const nextTrash = [...prev, movedImage]
            setSelectedTrashIndex(nextTrash.length - 1)
            return nextTrash
          })
        } catch (error) {}
      })()
    },
    [selectedImageIndex],
  )

  const onRestoreImage = useCallback(
    (image: ImageItem) => {
      ;(async () => {
        try {
          const response = await fetch('/api/images/restore', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ files: [image.name] }),
          })

          if (!response.ok) {
            throw new Error(`API responded with ${response.status}`)
          }

          let nextTrashSelection: ImageItem | null = null

          setTrash((prev) => {
            const filtered = prev.filter((i) => i.name !== image.name)

            if (filtered.length > 0) {
              const nextIndex = Math.min(selectedTrashIndex, filtered.length - 1)
              nextTrashSelection = filtered[nextIndex]
              setSelectedTrashIndex(nextIndex)
            } else {
              nextTrashSelection = null
              setSelectedTrashIndex(0)
            }

            return filtered
          })

          let restoredImageData: ImageItem | null = null

          setImages((prev) => {
            if (prev.some((i) => i.name === image.name)) {
              return prev
            }

            const restoredImage: ImageItem = {
              ...image,
              folder: 'images',
              src: image.src.replace('/data/trash/', '/data/images/'),
            }

            restoredImageData = restoredImage

            const nextImages = [...prev, restoredImage]

            if (!nextTrashSelection) {
              const restoredIndex = nextImages.length - 1
              setSelectedImageIndex(restoredIndex)
            }

            return nextImages
          })

          setSelectedImage(() => {
            if (nextTrashSelection) {
              return nextTrashSelection
            }

            // return restoredImageData ?? prevSelected ?? null
            return null
          })
        } catch (error) {}
      })()
    },
    [selectedTrashIndex],
  )

  // 이미지뷰에서 삭제,복구 클릭
  const onMoveImage = useCallback(
    (image: ImageItem, act: string) => {
      if (act === 'images') {
        onDeleteImage(image)
        // onNextImageView(image)
      } else if (act === 'trash') {
        onRestoreImage(image)
        // onNextImageView(image)
      }
    },
    [onDeleteImage, onRestoreImage],
  )

  const onRefreshImage = useCallback(() => {
    fetchAllImages()
  }, [fetchAllImages])

  return (
    <div className='flex h-full w-full'>
      <ResizablePanelGroup direction='horizontal' className=''>
        <ResizablePanel defaultSize={15} minSize={15} maxSize={40} className='items-center justify-center bg-muted/40 '>
          <div className='h-full overflow-auto'>
            <Accordion
              type='single'
              collapsible
              defaultValue='images'
              className='flex w-full  max-w-md flex-col gap-2'
              value={listOpenState}
              onValueChange={listOpenStateChange}
            >
              <AccordionItem key='images' value='images' className='rounded-lg border bg-background  last:border-b '>
                <AccordionTrigger className='group '>
                  <ImageListSelect title='이미지목록' imageListCount={images.length} />
                </AccordionTrigger>
                <AccordionContent className={cn('')}>
                  <ImageList
                    onSelect={(index) => onSelectImageList(index, 'images')}
                    ImageItems={images}
                    selectedIndex={selectedImageIndex}
                  />
                </AccordionContent>
              </AccordionItem>
              <AccordionItem key='trash' value='trash' className='rounded-lg border bg-background  last:border-b '>
                <AccordionTrigger className='group'>
                  <ImageListSelect title='휴지통' imageListCount={trash.length} />
                </AccordionTrigger>
                <AccordionContent>
                  <ImageList
                    onSelect={(index) => onSelectImageList(index, 'trash')}
                    ImageItems={trash}
                    selectedIndex={selectedTrashIndex}
                  />
                </AccordionContent>
              </AccordionItem>
            </Accordion>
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
            imageItem={selectedImage}
            onIndexChange={onIndexChangeView}
            onRefresh={onRefreshImage}
            onMove={onMoveImage}
            autoFocus={false}
            selectedIndex={
              selectedImage ? (selectedImage.folder === 'images' ? selectedImageIndex : selectedTrashIndex) : 0
            }
            imageLength={
              selectedImage ? (selectedImage.folder === 'images' ? images?.length || 0 : trash?.length || 0) : 0
            }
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
          <ImageInfo ImageItem={selectedImage} />
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  )
}
