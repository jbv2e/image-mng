'use client'
import { on } from 'events'
import { ChevronLeft, ChevronRight, Ghost, RefreshCcw, Trash2, ZoomIn, ZoomOut } from 'lucide-react'
import Image from 'next/image'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { transform } from 'zod'
import { is } from 'zod/v4/locales'
import { AlertDialog } from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
// import { Drawer, DrawerContent, DrawerDescription, DrawerHeader, DrawerTitle } from '@/components/ui/drawer'
import type { ImageItem } from '../types/image'

type ImageListProps = {
  ImageItems: ImageItem[]
  onSelect: (src: number) => void
  onDelete?: (src: number) => void
  selectedIndex: number
  error?: string | null
  wheelIndexThrottleMs?: number
  autoFocus?: boolean
  className?: string
}

const ImageView = ({
  ImageItems,
  onSelect,
  onDelete,
  selectedIndex,
  wheelIndexThrottleMs = 180,
  className,
}: ImageListProps) => {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const imgRef = useRef<HTMLImageElement | null>(null)

  const [containerSize, setContainerSize] = useState<{ width: number; height: number }>({ width: 0, height: 0 })
  const [imgSize, setImgSize] = useState<{ width: number; height: number }>({ width: 0, height: 0 })
  const [scale, setScale] = useState<number>(100)

  // 팬(드래그)
  const [isDragging, setIsDragging] = useState(false)
  const [dragStart, setDragStart] = useState<{ x: number; y: number } | null>(null)
  const [imgOffset, setImgOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 })

  // 이미지 인덱스 변경
  const prevImage = useCallback(() => {
    if (ImageItems.length === 0) return
    const newIndex = (selectedIndex - 1 + ImageItems.length) % ImageItems.length
    onSelect(newIndex)
    setImgOffset({ x: 0, y: 0 })
  }, [ImageItems, selectedIndex, onSelect])

  // useEffect(() => {
  //   if (ImageItems.length > 0) onSelect(selectedIndex)
  // }, [selectedIndex, ImageItems, onSelect])

  const nextImage = useCallback(() => {
    if (ImageItems.length === 0) return
    const newIndex = (selectedIndex + 1) % ImageItems.length
    onSelect(newIndex)
    setImgOffset({ x: 0, y: 0 })
  }, [ImageItems, selectedIndex, onSelect])

  useEffect(() => {
    setImgSize({
      width: (scale / 100.0) * ImageItems[selectedIndex]?.width || 0,
      height: (scale / 100.0) * ImageItems[selectedIndex]?.height || 0,
    })
  }, [scale, selectedIndex, ImageItems])

  // console.log(imgSize)
  return (
    <div
      ref={containerRef}
      className={cn('relative flex h-full w-full select-none overflow-hidden bg-background text-foreground', className)}
    >
      {/* 좌측/우측 이동 화살표 오버레이 */}
      <button
        type='button'
        className={cn(
          'absolute left-0 top-0 z-20 flex h-full w-16 items-center justify-center',
          'bg-gradient-to-r from-black/30 to-transparent text-white hover:from-black/40',
        )}
        aria-label='Previous Image'
        onClick={prevImage}
      >
        <ChevronLeft className='h-8 w-8' />
      </button>

      <button
        type='button'
        className={cn(
          'absolute right-0 top-0 z-20 flex h-full w-16 items-center justify-center',
          'bg-gradient-to-l from-black/30 to-transparent text-white hover:from-black/40',
        )}
        aria-label='Next Image'
        onClick={nextImage}
      >
        <ChevronRight className='h-8 w-8' />
      </button>

      {/* 상단 툴바 */}
      <div className='pointer-events-none absolute left-0 top-0 z-30 flex w-full items-center justify-between p2'>
        {/* 이미지 번호 */}
        <div className='pointer-events-auto rounded-full bg-black/40 px-3 py-1 text-xs text-white'>
          {ImageItems[selectedIndex] ? (
            <span title={ImageItems[selectedIndex].src}>
              {selectedIndex + 1}/{ImageItems.length} · {ImageItems[selectedIndex].name}
            </span>
          ) : (
            <span>0 · 0 (no image)</span>
          )}
        </div>

        {/* 확대/축소 삭제 */}
        <div className='pointer-events-auto flex items-center bg-black/40 rounded-full gap-1 text-white p-1'>
          <Button
            variant='ghost'
            size='icon'
            className='h-8 w-8 p-0'
            aria-label='Zoom In'
            onClick={() => setScale((prev: number) => prev + 10)}
          >
            <ZoomIn className='h-4 w-4' />
          </Button>
          <span className='mx-1 text-xs tabular-nums'>{Math.round(scale)}%</span>
          <Button
            variant='ghost'
            size='icon'
            className='h-8 w-8 p-0'
            aria-label='Zoom Out'
            onClick={() => setScale((prev: number) => prev - 10)}
          >
            <ZoomOut className='h-4 w-4' />
          </Button>
          <Button variant='ghost' size='icon' className='h-8 w-8 p-0' aria-label='Reset Zoom'>
            <RefreshCcw className='h-4 w-4' />
          </Button>
          {onDelete && ImageItems[selectedIndex] && (
            <Button variant='ghost' size='icon' className='h-8 w-8 p-0 text-white' aria-label='Delete Image'>
              <Trash2 className='h-4 w-4' />
            </Button>
          )}
        </div>
      </div>

      {/* 이미지 캔버스 */}
      {/* <div
        className={cn(
          'relative m-auto h-full w-full overflow-auto items-center justify-center',
          pannable ? (isDragging ? 'cursor-grabbing' : 'cursor-grab') : 'cursor-default',
        )}
        onMouseDown={onMouseDown}
        onMouseLeave={onMouseLeave}
        role='presentation'
      > */}
      <div
        className={cn('relative z-10 m-auto flex h-full w-full items-center justify-center overflow-auto')}
        aria-label='이미지 뷰어'
        role='presentation'
      >
        {ImageItems[selectedIndex] ? (
          <Image
            ref={imgRef}
            src={ImageItems[selectedIndex].src}
            alt={ImageItems[selectedIndex].name || `Image ${selectedIndex + 1}`}
            className='pointer-events-none max-h-none max-w-none select-none '
            style={{ width: imgSize.width, height: imgSize.height }}
            width={imgSize.width}
            height={imgSize.height}
            // fill
            // onLoad={onImageLoad}
            draggable={false}
          />
        ) : (
          <div className='absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-muted-foreground flex flex-col items-center'>
            <Ghost className='mb-2 h-12 w-12' />
            <span className='text-sm'>No Image</span>
          </div>
        )}
      </div>
    </div>
  )
}

export { ImageView }
