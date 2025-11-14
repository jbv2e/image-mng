import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import AccordionDemo from './components/Accodion-Test'

const servicesPage = () => {
  return (
    <div className='h-full bg-blue-100 '>
      Services Page
      <div className='h-[100px] overflow-auto '>
        <AccordionDemo />
      </div>
      <div></div>
    </div>
  )
}

export default servicesPage
