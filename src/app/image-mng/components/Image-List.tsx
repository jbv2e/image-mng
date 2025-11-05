'use client'

import { on } from 'events'
import Image from 'next/image'
import { use, useCallback, useEffect, useState } from 'react'
import { Card } from '@/components/ui/card'
import { ScrollArea } from '@/components/ui/scroll-area'
import { cn } from '@/lib/utils'
// import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel'
import type { ImageItem } from '../types/image'

// type ImageItem = {
//   src: string
//   name: string
// }

type ImageListProps = {
  ImageItems: ImageItem[]
  selectedIndex: number
  onSelect: (src: number) => void
  error?: string | null
}

const FALLBACK_ERROR = '이미지 목록을 불러오지 못했습니다.'

const ImageList = ({ onSelect, ImageItems, selectedIndex, error, ...props }: ImageListProps) => {
  // const [images, setImages] = useState<ImageItem[]>([])
  const [isLoading, setIsLoading] = useState(true)
  // const [selectedIndex, setSelectedIndex] = useState<number>(0)
  // const [error, setError] = useState<string | null>(null)

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (ImageItems.length === 0) {
        return
      }
      if (e.key === 'ArrowUp') {
        // Move to previous item
        e.preventDefault()
        // selectedIndex가 0보다 크면 1 감소, 그렇지 않으면 마지막 인덱스로 설정
        // setSelectedIndex((prevIndex) => (prevIndex > 0 ? prevIndex - 1 : ImageItems.length - 1))
        onSelect((selectedIndex - 1 + ImageItems.length) % ImageItems.length)
      } else if (e.key === 'ArrowDown') {
        // Move to next item
        e.preventDefault()
        // selectedIndex가 마지막 인덱스보다 작으면 1 증가, 그렇지 않으면 0으로 설정
        // setSelectedIndex((prevIndex) => (prevIndex + 1) % ImageItems.length)
        onSelect((selectedIndex + 1) % ImageItems.length)
      }
    },
    [ImageItems, onSelect, selectedIndex],
  )

  const cardClickHandler = useCallback(
    (i: number) => {
      onSelect(i)
    },
    [onSelect],
  )

  useEffect(() => {
    if (!ImageItems.length) return

    const active = document.querySelector<HTMLDivElement>(`[data-image-index="${selectedIndex}"]`)
    active?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }, [selectedIndex, ImageItems.length])

  // 키보드 이벤트 등록
  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [handleKeyDown])

  // ✅ 인덱스 변경 시 즉시 상위로 전달
  // useEffect(() => {
  //   if (ImageItems.length > 0) onSelect(selectedIndex)
  // }, [selectedIndex, ImageItems, onSelect])

  // useEffect(() => {
  //   let isCancelled = false

  //   const fetchImages = async () => {
  //     setIsLoading(true)
  //     setError(null)

  //     try {
  //       const response = await fetch('/api/images', { cache: 'no-store' })
  //       if (!response.ok) {
  //         throw new Error(`API responded with ${response.status}`)
  //       }

  //       const data: { images?: string[] } = await response.json()
  //       // console.log(data)
  //       if (!isCancelled) {
  //         const imageItems =
  //           data.images?.map((src) => ({
  //             src,
  //             name: src.split('/').pop() ?? src,
  //           })) ?? []
  //         setImages(imageItems)
  //       }
  //     } catch (err) {
  //       if (!isCancelled) {
  //         const message = err instanceof Error ? err.message : FALLBACK_ERROR
  //         setError(message)
  //       }
  //     } finally {
  //       if (!isCancelled) {
  //         setIsLoading(false)
  //       }
  //     }
  //   }

  //   fetchImages()

  //   return () => {
  //     isCancelled = true
  //   }
  // }, [])

  useEffect(() => {
    setIsLoading(true)
    // setError(null)

    if (ImageItems.length > 0) {
      setIsLoading(false)
    } else {
      setIsLoading(false)
    }
  }, [ImageItems])

  // useEffect(() => {
  // const renderContent = () => {
  //   if (isLoading) {
  //     return <p className='text-sm text-muted-foreground'>이미지를 불러오는 중입니다...</p>
  //   }

  //   if (error) {
  //     return (
  //       <p className='text-sm text-destructive' role='alert'>
  //         {error}
  //       </p>
  //     )
  //   }

  //   if (ImageItems.length === 0) {
  //     return <p className='text-sm text-muted-foreground'>표시할 이미지가 없습니다.</p>
  //   } else {
  //     setIsLoading(false)
  //   }

  //   return (
  //     <ul className='grid gap-3  '>
  //       {ImageItems.map((image) => (
  //         <li
  //           key={image.src}
  //           className='flex flex-col gap-2 rounded-lg border bg-card/50 p-2 transition hover:border-primary'
  //         >
  //           <div className='relative aspect-square w-full overflow-hidden rounded-md bg-muted'>
  //             <Image src={image.src} alt={image.name} fill sizes='120px' className='object-cover' />
  //           </div>
  //           <span className='truncate text-xs font-medium'>{image.name}</span>
  //         </li>
  //       ))}
  //     </ul>
  //   )
  // }
  // }, [ImageItems, error, isLoading]);

  return (
    <section className='flex h-full flex-1 min-h-0 flex-col rounded-lg border bg-background/40  shadow-sm'>
      <div className='flex items-center justify-between gap-2'>
        <h2 className='text-sm font-semibold'>이미지 목록</h2>
        <span className='text-xs text-muted-foreground'>{ImageItems.length} files</span>
      </div>
      {/* <div className='mt-3 flex-1 overflow-y-auto pr-1'>{renderContent()}</div> */}

      {/* {<div className='mt-3 flex-1 overflow-y-auto pr-1'>
        <ul className='grid gap-3  '>
          {ImageItems.map((image) => (
            <li
              key={image.src}
              className='flex flex-col gap-2 rounded-lg border bg-card/50 p-2 transition hover:border-primary'
            >

              <div className='relative aspect-square w-full overflow-hidden rounded-md bg-muted'>
                <Image src={image.src} alt={image.name} fill sizes='120px' className='object-cover' />
              </div>
              <span className='truncate text-xs font-medium'>{image.name}</span>
            </li>
          )) }
        </ul>
      </div>} */}

      {isLoading ? (
        <div className='mt-3 flex-1 overflow-y-auto pr-1'>Loading images...</div>
      ) : error ? (
        <div className='mt-3 flex-1 overflow-y-auto pr-1'>{error}</div>
      ) : ImageItems.length === 0 ? (
        <div className='mt-3 flex-1 overflow-y-auto pr-1'>No images available.</div>
      ) : (
        <ScrollArea className='mt-3 flex-1 min-h-0 bg-background pr-1'>
          <div className='flex w-full flex-col gap-2 p-2'>
            {ImageItems.map((image, i: number) => (
              <Card
                key={image.src}
                data-image-index={i}
                onClick={() => cardClickHandler(i)}
                className={cn(
                  'cursor-pointer transition-transform duration-100 hover:scale-[1.03] relative aspect-square rounded-md',
                  selectedIndex === i ? 'ring-2 ring-blue-500 ring-offset-2' : 'opacity-80',
                )}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <Image src={image.src} alt={`image-${i}`} className='w-full h-auto object-cover' fill sizes='120px' />
                {/* <Image src={image.src} alt={image.name} fill sizes='120px' className='object-cover' /> */}
                {/* <Image src={image.src} alt={image.name} className='w-full h-auto object-cover' fill /> */}
              </Card>
            ))}
          </div>
        </ScrollArea>
        // <div className='mt-3 flex-1 overflow-y-auto pr-1'>
        //   <ul className='grid gap-3  '>
        //     {ImageItems.map((image) => (
        //       <li
        //         key={image.src}
        //         className='flex flex-col gap-2 rounded-lg border bg-card/50 p-2 transition hover:border-primary'
        //       >
        //         <div className='relative aspect-square w-full overflow-hidden rounded-md bg-muted'>
        //           <Image src={image.src} alt={image.name} fill sizes='120px' className='object-cover' />
        //         </div>
        //         <span className='truncate text-xs font-medium'>{image.name}</span>
        //       </li>
        //     ))}
        //   </ul>
        // </div>
      )}
    </section>
  )
}

export { ImageList }
