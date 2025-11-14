'use client'
import { useCallback, useEffect } from 'react'
import { toast } from 'sonner'
import LabelInput from '@/components/common/LabelInput'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import type { ImageItem } from '../types/image'

type ImageInfoProps = {
  ImageItem: ImageItem | null
}

const ImageInfo = ({ ImageItem }: ImageInfoProps) => {
  // useEffect(() => {
  //   console.log('ImageItem in ImageInfo:', ImageItem)
  // }, [ImageItem])

  const handleCopy = useCallback((text: string) => {
    if (!text) return
    navigator.clipboard.writeText(text)
    toast.success(' 복사되었습니다!', { duration: 1000, position: 'bottom-center' })
  }, [])

  return (
    <div className='flex'>
      <div className=' flex-col gap-2 p-4 w-full'>
        <div className='flex flex-row gap-2 no-wrap justify-end '>
          <LabelInput
            label='사진'
            labelClassName='text-sm'
            containerClassName='w-full'
            value={ImageItem?.name}
            inputClassName='w-full flex-1 '
          />
          <Button
            className={cn('mt-2 w-9')}
            variant='outline'
            size='sm'
            onClick={() => handleCopy(ImageItem?.name ?? '')}
          >
            복사
          </Button>
        </div>

        <div className='flex flex-row gap-2 no-wrap justify-end '>
          <LabelInput
            label='사진'
            labelClassName='text-sm'
            containerClassName='w-full'
            value={ImageItem?.src}
            inputClassName='w-full flex-1 '
          />
          <Button
            className={cn('mt-2 w-9')}
            variant='outline'
            size='sm'
            onClick={() => handleCopy(ImageItem?.src ?? '')}
          >
            복사
          </Button>
        </div>
      </div>
    </div>
  )
}

export default ImageInfo
