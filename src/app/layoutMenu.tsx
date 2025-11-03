import Link from 'next/link'
import path from 'path'
import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  navigationMenuTriggerStyle,
} from '@/components/ui/navigation-menu'
import { cn } from '@/lib/utils'

export const LayoutMenu = () => {
  const menuItems = [
    { href: '/', label: '홈' },
    { href: '/image-mng', label: '관리' },
    { href: '/services', label: '서비스' },
    { href: '/test-page', label: 'test' },
  ]
  const pathname = typeof window !== 'undefined' ? window.location.pathname : ''

  return (
    <NavigationMenu className='border-b'>
      <NavigationMenuList className='w-full mx-auto px-4 h-16 flex items-center '>
        {menuItems.map((item) => {
          const isActive = pathname === item.href
          return (
            <NavigationMenuItem key={item.href} className=''>
              <NavigationMenuLink asChild className={navigationMenuTriggerStyle()} active={pathname === item.href}>
                <Link href={item.href}>{item.label}</Link>
              </NavigationMenuLink>
              {/* <NavigationMenuLink className={navigationMenuTriggerStyle()} >
              <Link href={item.href}>{item.label}</Link>
            </NavigationMenuLink> */}
            </NavigationMenuItem>
          )
        })}
        {/* <NavigationMenuItem className='w-full flex flex-row justify-center'>
          <NavigationMenuLink className='text-xl font-bold  items-center hover:text-gray-600  ' asChild>
            <Link href='/'>Home</Link>
          </NavigationMenuLink>
        </NavigationMenuItem>
        <NavigationMenuItem>
          <NavigationMenuLink className='text-xl font-bold hover:font-bold hover:text-gray-600  items-center' asChild>
            <Link href='/image-mng'>관리</Link>
          </NavigationMenuLink>
        </NavigationMenuItem> */}
      </NavigationMenuList>
    </NavigationMenu>
  )
}
