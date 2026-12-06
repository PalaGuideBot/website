import { Link, usePage } from '@inertiajs/react'
import { ExternalLinkIcon } from 'lucide-react'
import * as React from 'react'

import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  sidebarMenuButtonVariants,
  SidebarMenuItem,
} from '~/components/ui/sidebar'
import { cn } from '~/lib/utils'

const links = [
  {
    title: 'Tableau de bord',
    url: '/staff',
  },
  {
    title: 'Utilisateurs',
    url: '/staff/users',
  },
  {
    title: 'Rôles',
    url: '/staff/roles',
  },
  {
    title: 'Giveaways',
    url: '/staff/giveaways',
  },
  {
    title: 'Clés API',
    url: '/staff/api-keys',
  },
]

const StaffSidebar = ({ className, ...props }: React.ComponentProps<typeof SidebarGroup>) => {
  const { url } = usePage()

  return (
    <SidebarGroup className={cn('p-0', className)} {...props}>
      <SidebarGroupLabel>Staff</SidebarGroupLabel>
      <SidebarMenu>
        {links.map((item) => (
          <SidebarMenuItem key={item.url}>
            <Link
              href={item.url}
              className={sidebarMenuButtonVariants()}
              data-active={item.url === url || url.replace('/staff', '').startsWith(item.url)}
            >
              <span>{item.title}</span>
            </Link>
          </SidebarMenuItem>
        ))}
      </SidebarMenu>
      <SidebarGroupLabel>Services externes</SidebarGroupLabel>
      <SidebarMenu>
        <SidebarMenuItem>
          <a
            href="https://dash.palaguidebot.fr"
            target="_blank"
            className={sidebarMenuButtonVariants()}
          >
            <span>Dokploy</span>
            <ExternalLinkIcon className="size-4" />
          </a>
        </SidebarMenuItem>
        <SidebarMenuItem>
          <a
            href="https://umami.palaguidebot.fr"
            target="_blank"
            className={sidebarMenuButtonVariants()}
          >
            <span>Umami</span>
            <ExternalLinkIcon className="size-4" />
          </a>
        </SidebarMenuItem>
      </SidebarMenu>
    </SidebarGroup>
  )
}

export { StaffSidebar }
