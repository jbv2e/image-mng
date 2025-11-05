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
  const [scale, setScale] = useState(1.0)

  // 팬(드래그)
  const [isDragging, setIsDragging] = useState(false)
  const [dragStart, setDragStart] = useState<{ x: number; y: number } | null>(null)
  const [imgOffset, setImgOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 })

  // 컨테이너 리사이즈 감지
  useEffect(() => {
    const el = containerRef.current
    if (!el) return

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect
        setContainerSize({ width, height })
      }
    })
    resizeObserver.observe(el)

    return () => {
      resizeObserver.unobserve(el)
      resizeObserver.disconnect()
    }
  }, [])

  useEffect(() => {
    setImgSize({
      width: scale * ImageItems[selectedIndex]?.width || 0,
      height: scale * ImageItems[selectedIndex]?.height || 0,
    })
  }, [scale, selectedIndex, ImageItems])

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

  // 배율에 맞춰 보여질 이미지 크기 계산
  // const fitScale = useMemo(() => {

  //   // setImgSize({ width: ImageItems[selectedIndex].width , height: ImageItems[selectedIndex].height || 0 })

  //   // if (imgSize.width === 0 || imgSize.height === 0) return 1
  //   // const scaleX = containerSize.width / imgSize.width
  //   // const scaleY = containerSize.height / imgSize.height
  //   // return Math.min(scaleX, scaleY, 1)
  // }, [ImageItems, selectedIndex, scale])

  // 이미지 크기가 containerSize 보다 클때  팬 가능
  const pannable = useMemo(() => {
    return imgSize.width > containerSize.width || imgSize.height > containerSize.height
  }, [imgSize, containerSize])

  // 이미지 로드 후 natural 크기로 설정
  const onImageLoad = useCallback((e: React.SyntheticEvent<HTMLImageElement, Event>) => {
    const img = imgRef.current
    if (!img) return
    setImgSize({ width: img.naturalWidth, height: img.naturalHeight })
  }, [])
  //**** 이미지 div 이벤트 */

  const onMouseDown = useCallback(
    (e: React.MouseEvent<HTMLDivElement, MouseEvent>) => {
      if (!pannable) return
      setIsDragging(true)
      setDragStart({ x: e.clientX - imgOffset.x, y: e.clientY - imgOffset.y })
    },
    [pannable, imgOffset],
  )

  const onMouseUp = useCallback(() => {
    setIsDragging(false)
    setDragStart(null)
  }, [])

  const onMouseLeave = useCallback(() => {
    isDragging && setDragStart(null)
  }, [isDragging])

  const onMouseMove = useCallback(
    (e: MouseEvent) => {
      if (!isDragging || !dragStart) return
      const newX = e.clientX - dragStart.x
      const newY = e.clientY - dragStart.y
      setImgOffset({ x: newX, y: newY })
    },
    [isDragging, dragStart],
  )

  const endDrag = useCallback(() => {
    setIsDragging(false)
    setDragStart(null)
  }, [])

  useEffect(() => {
    if (!isDragging) return

    const handleMouseUp = () => {
      endDrag()
    }

    window.addEventListener('mouseup', handleMouseUp)
    window.addEventListener('mousemove', onMouseMove)
    return () => {
      window.removeEventListener('mouseup', handleMouseUp)
    }
  }, [isDragging, onMouseMove, endDrag])

  // 스타일 변환
  const transformStyle = useMemo(() => {
    return {
      transform: `translate(${imgOffset.x}px, ${imgOffset.y}px) scale(${scale})`,
      transition: isDragging ? 'none' : 'transform 0.12s ease-out',
      transformOrigin: 'center center',
    } as React.CSSProperties
  }, [imgOffset, scale, isDragging])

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
          <Button variant='ghost' size='icon' className='h-8 w-8 p-0' aria-label='Zoom In'>
            <ZoomIn className='h-4 w-4' />
          </Button>
          <span className='mx-1 text-xs tabular-nums'>{Math.round(scale * 100)}</span>
          <Button variant='ghost' size='icon' className='h-8 w-8 p-0' aria-label='Zoom Out'>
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
        className={cn(
          'relative z-10 m-auto flex h-full w-full items-center justify-center overflow-hidden',
          pannable ? (isDragging ? 'cursor-grabbing' : 'cursor-grab') : 'cursor-default',
        )}
        onMouseDown={onMouseDown}
        onMouseLeave={() => isDragging && setIsDragging(false)}
        aria-label='이미지 뷰어'
        role='application'
      >
        {ImageItems[selectedIndex] ? (
          <Image
            ref={imgRef}
            src={ImageItems[selectedIndex].src}
            alt={ImageItems[selectedIndex].name || `Image ${selectedIndex + 1}`}
            className='pointer-events-none max-h-none max-w-none select-none'
            width={imgSize.width}
            height={imgSize.height}
            // fill
            style={transformStyle}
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
