import { Trash2, ZoomIn, ZoomOut } from 'lucide-react'
import Image from 'next/image'
import { useCallback, useEffect, useRef, useState } from 'react'
import { AlertDialog } from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
// import { Drawer, DrawerContent, DrawerDescription, DrawerHeader, DrawerTitle } from '@/components/ui/drawer'
import type { ImageItem } from '../types/image'

type ImageListProps = {
  ImageItems: ImageItem[]
  onSelect: (src: number) => void
  onDelete?: (src: number) => void
  selectedIndex: number
  error?: string | null
}

const ImageView = ({ ImageItems, onSelect, onDelete, selectedIndex }: ImageListProps) => {
  // const [drawerOpen, setDrawerOpen] = useState(false)
  const [scale, setScale] = useState(1)
  const [position, setPosition] = useState({ x: 0, y: 0 })
  const [currentImageSrc, setCurrentImageSrc] = useState<string | null>(null)
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const [isDragging, setIsDragging] = useState(false)
  const [dragStart, setDragStart] = useState<{ x: number; y: number }>({ x: 0, y: 0 })
  const imageContainerRef = useRef<HTMLDivElement>(null)
  // 이미지 인덱스 이동
  const handlePrevious = useCallback(() => {
    if (ImageItems.length === 0) return
    onSelect(selectedIndex > 0 ? selectedIndex - 1 : ImageItems.length - 1)
    setPosition({ x: 0, y: 0 })
  }, [selectedIndex, ImageItems.length, onSelect])

  const handleNext = useCallback(() => {
    if (ImageItems.length === 0) return
    onSelect((selectedIndex + 1) % ImageItems.length)

    setPosition({ x: 0, y: 0 })
  }, [selectedIndex, ImageItems.length, onSelect])

  // 확대
  const handleZoomIn = useCallback(() => {
    setScale((prev) => Math.min(prev + 0.1, 3))
  }, [])

  // 축소
  const handleZoomOut = useCallback(() => {
    setScale((prev) => Math.max(prev - 0.1, 0.1))
  }, [])

  // 휠 이벤트로 확대/축소
  const handleWheel = useCallback(
    (e: React.WheelEvent) => {
      e.preventDefault()
      if (e.deltaY < 0) {
        // 스크롤 업 - 확대
        handleZoomIn()
      } else {
        // 스크롤 다운 - 축소
        handleZoomOut()
      }
    },
    [handleZoomIn, handleZoomOut],
  )

  // 마우스 드래그로 이미지 이동

  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      if (scale < 1) return
      setIsDragging(true)
      setDragStart({ x: e.clientX - position.x, y: e.clientY - position.y })
      e.preventDefault()
    },
    [scale, position],
  )

  const handleMouseMove = useCallback(
    (e: React.MouseEvent) => {
      if (!isDragging || scale < 1) return
      setPosition({ x: e.clientX - dragStart.x, y: e.clientY - dragStart.y })
    },
    [isDragging, dragStart, scale],
  )

  const handleMouseUp = useCallback(() => {
    setIsDragging(false)
  }, [])

  // 마우스가 영역을 벗어날 때
  const handleMouseLeave = useCallback(() => {
    setIsDragging(false)
  }, [])

  // 스케일 변경시 위치 초기화
  useEffect(() => {
    if (scale === 1) {
      setPosition({ x: 0, y: 0 })
    }
  }, [scale])

  useEffect(() => {
    if (ImageItems && ImageItems[selectedIndex]) {
      setCurrentImageSrc(ImageItems[selectedIndex].src)
      setScale(1)
      setPosition({ x: 0, y: 0 })
    }
  }, [ImageItems, selectedIndex])

  return (
    <div className='relative w-full h-screen flex flex-col items-center justify-center bg-gray-200'>
      {/* 상단 컨트롤 바 */}
      <div className='absolute top-0 left-0 right-0 z-10 bg-black/50  p4 flex items-center justify-between'>
        <div className='text-white text-sm'>
          <p className='font-semibold'>{ImageItems[selectedIndex]?.name}</p>
          <p className='text-gray-300'>
            {selectedIndex + 1} / {ImageItems.length}
          </p>
        </div>

        {/* 이미지 확대, 축소 버튼 */}
        <div className='flex items-center gap-2'>
          <span className='text-white text-sm mr-2'>{Math.round(scale * 100)}%</span>
          <Button
            variant='ghost'
            size='icon'
            onClick={handleZoomIn}
            className='text-white hover:bg-white/80 '
            disabled={scale >= 5}
          >
            <ZoomIn className='w-5 h-5' />
          </Button>

          <Button
            variant='ghost'
            size='icon'
            onClick={handleZoomOut}
            className='text-white hover:bg-white/80'
            disabled={scale >= 5}
          >
            <ZoomOut className='w-5 h-5' />
          </Button>

          {onDelete && (
            <Button
              variant='ghost'
              size='icon'
              onClick={() => setShowDeleteDialog(true)}
              className='text-red-400 hover:bg-white/80 '
            >
              <Trash2 className='w-5 h-5' />
            </Button>
          )}
        </div>
      </div>

      {/* 이미지 표시 영역 */}
      <div
        ref={imageContainerRef}
        className='flex-1 flex items-center justify-center overflow-hidden '
        style={{
          cursor: scale > 1 ? (isDragging ? 'grabbing' : 'grab') : 'default',
          userSelect: 'none',
        }}
        onWheel={handleWheel}
        // onMouseDown={}
      >
        {/* <div
          className='max-w-full max-h-full transition-transform duration-200'
          style={{
            transform: `scale(${scale}) translate(${position.x / scale}px, ${position.y / scale}px)`,
            pointerEvents: 'none',
            backgroundImage: `url(${ImageItems[selectedIndex]?.src})`,
            backgroundSize: 'contain',
            backgroundRepeat: 'no-repeat',
            backgroundPosition: 'center',
            width: '100%',
            height: '100%',
          }}
          role='img'
          // aria-label={currentImage.filename}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseLeave}
        /> */}
        <Image
          src={ImageItems[selectedIndex].src}
          alt='Selected'
          style={{
            transform: `scale(${scale}) translate(${position.x / scale}px, ${position.y / scale}px)`,
            cursor: isDragging ? 'grabbing' : scale > 1 ? 'grab' : 'default',
            transition: isDragging ? 'none' : 'transform 0.3s ease',
            maxWidth: '100%',
            maxHeight: '100%',
          }}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseLeave}
          fill
        />
      </div>

      {/* {currentImageSrc} */}
      {/* {ImageItems && ImageItems[selectedIndex] ? ImageItems[selectedIndex].src : 'No Image'} */}
      {/* <Button variant='outline' onClick={() => setDrawerOpen(true)}>
        Open Drawer
      </Button> */}

      {/* Drawer (오른쪽 슬라이드 방식) */}
      {/* <Drawer open={drawerOpen} onOpenChange={setDrawerOpen}>
        <DrawerContent className='fixed right-0 top-0 h-full w-[400px] border-l bg-background shadow-lg z-50'>
          <DrawerHeader>
            <DrawerTitle>Drawer Title</DrawerTitle>
            <DrawerDescription>이 영역에 로그, 이미지 정보, 상세 데이터 등을 표시할 수 있습니다.</DrawerDescription>
          </DrawerHeader>
          <div className='p-4 space-y-2'>
            <p>Custom drawer content here.</p>
            <Button onClick={() => setDrawerOpen(false)}>닫기</Button>
          </div>
        </DrawerContent>
      </Drawer> */}
    </div>
  )
}

export { ImageView }
