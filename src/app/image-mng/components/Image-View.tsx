'use client'
// import { on } from 'events'
// import { on } from 'events'
import { ChevronLeft, ChevronRight, Ghost, RefreshCcw, Trash2, Undo2, ZoomIn, ZoomOut } from 'lucide-react'
import Image from 'next/image'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
// import { transform } from 'zod'
// import { is } from 'zod/v4/locales'
// import { AlertDialog } from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
// import { Drawer, DrawerContent, DrawerDescription, DrawerHeader, DrawerTitle } from '@/components/ui/drawer'
import type { ImageItem } from '../types/image'

type ImageListProps = {
  imageItem: ImageItem | null
  onIndexChange?: (image: ImageItem, act: string) => void
  onRefresh: () => void
  onMove?: (image: ImageItem, act: string) => void
  error?: string | null
  wheelIndexThrottleMs?: number
  autoFocus?: boolean
  className?: string
  selectedIndex: number
  imageLength: number
}

const ImageView = ({
  imageItem,
  onIndexChange,
  onRefresh,
  onMove,
  wheelIndexThrottleMs = 200,
  className,
  selectedIndex,
  imageLength,
}: ImageListProps) => {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const dragInfoRef = useRef<{ startX: number; startY: number; scrollLeft: number; scrollTop: number } | null>(null)
  const imgRef = useRef<HTMLImageElement | null>(null)
  const lastWheelSwitchRef = useRef<number>(0)

  const [containerSize, setContainerSize] = useState<{ width: number; height: number }>({ width: 0, height: 0 })
  // const [scrollWidth, setScrollWidth] = useState<number>(0)
  const [imgSize, setImgSize] = useState<{ width: number; height: number }>({ width: 0, height: 0 })
  const [scale, setScale] = useState<number>(100)

  // 팬(드래그)
  const [isDragging, setIsDragging] = useState(false)
  // const [dragStart, setDragStart] = useState<{ x: number; y: number } | null>(null)
  // const [imgOffset, setImgOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 })

  // 컨테이너 리사이즈 감지
  useEffect(() => {
    const el = containerRef.current
    if (!el) return

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect
        setContainerSize({ width, height })
        // console.log(el.offsetWidth - el.clientWidth)
        // setScrollWidth(el.offsetWidth - el.clientWidth)
      }
    })
    resizeObserver.observe(el)

    return () => {
      resizeObserver.unobserve(el)
      resizeObserver.disconnect()
    }
  }, [])

  // 이미지 인덱스 변경
  const prevImage = useCallback(() => {
    if (!imageItem) return
    onIndexChange?.(imageItem, 'prev')
    containerRef.current?.focus()
    // setImgOffset({ x: 0, y: 0 })
  }, [imageItem, onIndexChange])

  const nextImage = useCallback(() => {
    if (!imageItem) return
    onIndexChange?.(imageItem, 'next')
    containerRef.current?.focus()
    // setImgOffset({ x: 0, y: 0 })
  }, [imageItem, onIndexChange])

  // useEffect(() => {
  //   if (imageItems.length > 0) onSelect(selectedIndex)
  // }, [selectedIndex, imageItems, onSelect])

  // const nextImage = useCallback(() => {
  //   if (imageItems.length === 0) return
  //   const newIndex = (selectedIndex + 1) % imageItems.length
  //   onSelect(newIndex)
  //   containerRef.current?.focus()
  //   // setImgOffset({ x: 0, y: 0 })
  // }, [imageItems, selectedIndex, onSelect])

  useEffect(() => {
    setImgSize({
      width: (scale / 100.0) * (imageItem?.width || 0),
      height: (scale / 100.0) * (imageItem?.height || 0),
    })
  }, [scale, imageItem])

  const pannable = useMemo(() => {
    return imgSize.width > containerSize.width || imgSize.height > containerSize.height
  }, [imgSize, containerSize])

  // const isWidthOver = useMemo(() => {
  //   return imgSize.width > containerSize.width
  // }, [imgSize, containerSize])

  const isHeightOver = useMemo(() => {
    return imgSize.height > containerSize.height
  }, [imgSize, containerSize])

  /* 이미지 마우스 드래그 이벤트 */
  const onImageMouseDown = useCallback(
    (event: React.MouseEvent) => {
      containerRef.current?.focus()
      if (!containerRef.current || !pannable) return
      dragInfoRef.current = {
        startX: event.clientX,
        startY: event.clientY,
        scrollLeft: containerRef.current.scrollLeft,
        scrollTop: containerRef.current.scrollTop,
      }
      setIsDragging(true)
      event.preventDefault()
    },
    [pannable],
  )

  // 이미지 변경시 스크롤 위치 초기화
  useEffect(() => {
    if (!imageItem) return

    if (containerRef.current) containerRef.current.scrollTop = 0
  }, [imageItem])

  useEffect(() => {
    if (!isDragging) return

    const onMouseMove = (event: MouseEvent) => {
      if (!containerRef.current || !dragInfoRef.current) return
      const dx = event.clientX - dragInfoRef.current.startX
      const dy = event.clientY - dragInfoRef.current.startY
      containerRef.current.scrollLeft = dragInfoRef.current.scrollLeft - dx
      containerRef.current.scrollTop = dragInfoRef.current.scrollTop - dy
    }

    const onMouseUp = () => {
      setIsDragging(false)
      dragInfoRef.current = null
    }

    window.addEventListener('mousemove', onMouseMove)
    window.addEventListener('mouseup', onMouseUp)
    window.addEventListener('mouseleave', onMouseUp)

    return () => {
      window.removeEventListener('mousemove', onMouseMove)
      window.removeEventListener('mouseup', onMouseUp)
      window.removeEventListener('mouseleave', onMouseUp)
    }
  }, [isDragging])

  // useEffect(() => {
  //   const el = containerRef.current
  //   if (!el) return

  //   const handleWheel = (event: WheelEvent) => {
  //     // 커스텀 로직
  //     if (pannable) {
  //       event.preventDefault()
  //       if (event.deltaY < 0) prevImage()
  //       else if (event.deltaY > 0) nextImage()
  //     }
  //   }

  //   el.addEventListener('wheel', handleWheel, { passive: false })
  //   return () => el.removeEventListener('wheel', handleWheel)
  // }, [pannable, prevImage, nextImage])

  // useEffect(() => {
  //   const el = containerRef.current
  //   if (!el) return

  //   // 확대 상태에서 휠로 스크롤 끝에 도달했을 때 이전/다음 이미지를 탐색하는 로직
  //   const onContainerWheel = (event: WheelEvent) => {
  //     // const el = containerRef.current
  //     // if (!el) return

  //     // 이전/다음 이미지로 넘어갈 수 있는지 체크하면서 쓰로틀을 적용
  //     const attemptNavigate = (direction: 'prev' | 'next') => {
  //       const now = Date.now()
  //       if (now - lastWheelSwitchRef.current < wheelIndexThrottleMs) {
  //         return false
  //       }
  //       lastWheelSwitchRef.current = now

  //       if (direction === 'prev') {
  //         prevImage()
  //       } else {
  //         nextImage()
  //       }
  //       return true
  //     }

  //     if (!pannable) {
  //       console.log('attemptNavigate')
  //       // 스크롤할 여유가 없으면 휠 방향에 따라 즉시 이미지 인덱스를 이동
  //       if (event.deltaY < 0) {
  //         if (attemptNavigate('prev')) event.preventDefault()
  //       } else if (event.deltaY > 0) {
  //         if (attemptNavigate('next')) event.preventDefault()
  //       }
  //       return
  //     }

  //     const tolerance = 1
  //     const atTop = el.scrollTop <= tolerance
  //     const atBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - tolerance

  //     if (event.deltaY < 0 && atTop) {
  //       // 스크롤이 맨 위에 닿은 상태에서 계속 위로 돌리면 이전 이미지로 이동
  //       if (attemptNavigate('prev')) event.preventDefault()
  //     } else if (event.deltaY > 0 && atBottom) {
  //       // 스크롤이 맨 아래에 닿은 상태에서 계속 아래로 돌리면 다음 이미지로 이동
  //       if (attemptNavigate('next')) event.preventDefault()
  //     }
  //   }

  //   el.addEventListener('wheel', onContainerWheel, { passive: false })
  // }, [prevImage, nextImage, pannable, wheelIndexThrottleMs])

  // 확대 상태에서 휠로 스크롤 끝에 도달했을 때 이전/다음 이미지를 탐색하는 로직
  const onContainerWheel = useCallback(
    (event: React.WheelEvent<HTMLDivElement>) => {
      const el = containerRef.current
      if (!el || !imageItem) return

      // 이전/다음 이미지로 넘어갈 수 있는지 체크하면서 쓰로틀을 적용
      const attemptNavigate = (direction: 'prev' | 'next') => {
        const now = Date.now()
        if (now - lastWheelSwitchRef.current < wheelIndexThrottleMs) {
          return false
        }
        lastWheelSwitchRef.current = now
        if (direction === 'prev') {
          prevImage()
        } else {
          nextImage()
        }
        return true
      }

      if (!pannable) {
        // 스크롤할 여유가 없으면 휠 방향에 따라 즉시 이미지 인덱스를 이동
        if (event.deltaY < 0) {
          attemptNavigate('prev')
          // if (attemptNavigate('prev')) event.preventDefault()
        } else if (event.deltaY > 0) {
          // if (attemptNavigate('next')) event.preventDefault()
          attemptNavigate('next')
        }
        return
      }

      const tolerance = 1
      const atTop = el.scrollTop <= tolerance
      const atBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - tolerance

      if (event.deltaY < 0 && atTop) {
        // 스크롤이 맨 위에 닿은 상태에서 계속 위로 돌리면 이전 이미지로 이동
        // if (attemptNavigate('prev')) event.preventDefault()
        attemptNavigate('prev')
      } else if (event.deltaY > 0 && atBottom) {
        // 스크롤이 맨 아래에 닿은 상태에서 계속 아래로 돌리면 다음 이미지로 이동
        // if (attemptNavigate('next')) event.preventDefault()
        attemptNavigate('next')
      }
    },
    [imageItem, nextImage, pannable, prevImage, wheelIndexThrottleMs],
  )

  const onZoomIn = useCallback(() => {
    setScale((prev) => prev + 10)
  }, [])

  const onZoomOut = useCallback(() => {
    setScale((prev) => prev - 10)
  }, [])

  const onRefreshClick = useCallback(() => {
    onRefresh?.()
  }, [onRefresh])

  const onMoveClick = useCallback(() => {
    if (!imageItem) return
    const act = imageItem.folder === 'images' ? 'images' : 'trash'
    onMove?.(imageItem, act)
  }, [onMove, imageItem])

  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    el.scrollTop = 0
    el.scrollLeft = 0
  }, [])

  // 키보드 이벤트
  const onContainerKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLDivElement>) => {
      // console.log(event.key)
      if (event.key === 'ArrowUp') {
        // 더이상 스크롤을 할 수 없음을 감지
        if (containerRef.current?.scrollTop === 0) {
          prevImage()
        }
        // console.log('arrowLeft')
        // prevImage()
        // event.preventDefault()
      } else if (event.key === 'ArrowDown') {
        const scrollTop = containerRef.current?.scrollTop ? containerRef.current.scrollTop : 0
        const scrollHeight = containerRef.current?.scrollHeight ? containerRef.current.scrollHeight : 0
        const clientHeight = containerRef.current?.clientHeight ? containerRef.current.clientHeight : 1
        if (Math.round(scrollTop + clientHeight) >= scrollHeight) {
          // 스크롤 위치 초기화
          nextImage()
          // if (containerRef.current) containerRef.current.scrollTop = 0
          event.preventDefault()

          //prevImage()
        }
        // console.log('arrowRight')
        // nextImage()
        // event.preventDefault()
      }
      if (event.key === 'ArrowLeft') {
        if (containerRef.current?.scrollLeft === 0) {
          prevImage()
        }
        // console.log('arrowLeft')
        // prevImage()
        // event.preventDefault()
      } else if (event.key === 'ArrowRight') {
        const scrollLeft = containerRef.current?.scrollLeft ? containerRef.current.scrollLeft : 0
        const scrollWidth = containerRef.current?.scrollWidth ? containerRef.current.scrollWidth : 0
        const clientWidth = containerRef.current?.clientWidth ? containerRef.current.clientWidth : 1
        // console.log(`${Math.round(scrollLeft + clientWidth)}, ${scrollWidth}`)
        if (Math.round(scrollLeft + clientWidth) >= scrollWidth) {
          // 스크롤 위치 초기화
          // console.log('next')
          nextImage()
          // if (containerRef.current) containerRef.current.scrollLeft = 0
          event.preventDefault()
        }
        // console.log('arrowRight')
        // nextImage()
        // event.preventDefault()
      } else if (event.key === '+') {
        onZoomIn()
      } else if (event.key === '-') {
        onZoomOut()
      } else if (event.key === 'F5') {
        event.preventDefault()
      }
      // event.preventDefault()
      event.stopPropagation()
    },
    [nextImage, prevImage, onZoomIn, onZoomOut],
  )

  // console.log(imgSize)
  return (
    <div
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
          `absolute top-0 z-20 flex h-full w-16 items-center justify-center `,
          isHeightOver ? `right-[15px] ` : `right-0`,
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
          {imageItem ? (
            <span title={imageItem.src}>
              ({imageItem.folder}) - {selectedIndex + 1}/{imageLength} · {imageItem.name}
            </span>
          ) : (
            <span>0 · 0 (no image)</span>
          )}
        </div>

        {/* 확대/축소 삭제 */}
        <div className='pointer-events-auto flex items-center bg-black/40 rounded-full gap-1 text-white p-1'>
          <Button variant='ghost' size='icon' className='h-8 w-8 p-0' aria-label='Zoom In' onClick={onZoomIn}>
            <ZoomIn className='h-4 w-4' />
          </Button>
          <span className='mx-1 text-xs tabular-nums'>{Math.round(scale)}%</span>
          <Button variant='ghost' size='icon' className='h-8 w-8 p-0' aria-label='Zoom Out' onClick={onZoomOut}>
            <ZoomOut className='h-4 w-4' />
          </Button>
          <Button variant='ghost' size='icon' className='h-8 w-8 p-0' aria-label='Reset Zoom' onClick={onRefreshClick}>
            <RefreshCcw className='h-4 w-4' />
          </Button>
          {onMove && imageItem?.folder === 'images' && (
            <Button
              variant='ghost'
              size='icon'
              className='h-8 w-8 p-0 text-white'
              aria-label='Delete Image'
              onClick={onMoveClick}
            >
              <Trash2 className='h-4 w-4' />
            </Button>
          )}

          {onMove && imageItem?.folder === 'trash' && (
            <Button
              variant='ghost'
              size='icon'
              className='h-8 w-8 p-0 text-white'
              aria-label='Delete Image'
              onClick={onMoveClick}
            >
              <Undo2 className='h-4 w-4' />
            </Button>
          )}
        </div>
      </div>

      {/* 이미지 캔버스 */}
      <div
        ref={containerRef}
        className={cn(
          'relative z-10 m-auto flex h-full w-full overflow-auto',
          pannable ? 'items-start justify-start' : 'items-center justify-center',
          isDragging ? 'cursor-grabbing' : pannable ? 'cursor-grab' : 'cursor-default',
        )}
        aria-label='이미지 뷰어'
        role='application'
        onMouseDown={onImageMouseDown}
        onWheel={onContainerWheel}
        onKeyDown={onContainerKeyDown}
      >
        {imageItem ? (
          <Image
            ref={imgRef}
            src={imageItem.src}
            alt={imageItem.name || `Image ${selectedIndex + 1}`}
            className='pointer-events-none max-h-none max-w-none select-none '
            style={{ width: imgSize.width, height: imgSize.height }}
            width={imageItem?.width ?? 1}
            height={imageItem?.height ?? 1}
            // fill
            // onLoad={onImageLoad}
            draggable={false}
            // onKeyDown={() => console.log('image key')}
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
