import { MinusIcon, PlusIcon } from 'lucide-react'

const ImageListSelect = ({ title, imageListCount }: { title: string; imageListCount: number }) => {
  return (
    <div className='flex w-full items-center justify-between'>
      {/* <div className='flex items-center gap-3'> */}
      <div className='relative size-4 shrink-0'>
        <PlusIcon className='absolute inset-0 size-4 text-muted-foreground transition-opacity duration-200 group-data-[state=open]:opacity-0' />
        <MinusIcon className='absolute inset-0 size-4 text-muted-foreground opacity-0 transition-opacity duration-200 group-data-[state=open]:opacity-100' />
      </div>
      <span className='flex-1 text-left'>{title}</span>
      {/* </div> */}
      <span className='flex-1 text-right'>{imageListCount}</span>
    </div>
  )
}

export default ImageListSelect
