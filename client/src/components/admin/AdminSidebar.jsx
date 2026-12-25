// import React from 'react'
// import { LayoutDashboardIcon, ListCollapseIcon, ListIcon, PlusSquareIcon } from 'lucide-react'
// import { assets } from '../../assets/assets'
// import { NavLink } from 'react-router-dom'

// const AdminSidebar = () => {

//     const user = {
//         firstName: 'Admin',
//         lastName: 'User',
//         imageUrl: assets.profile,
//     }

//     const adminNavlinks = [
//         { name: 'Dashboard', path: '/admin', icon: LayoutDashboardIcon},
//         { name: 'Add Shows', path: '/admin/add-shows', icon: PlusSquareIcon},
//         { name: 'List Shows', path: '/admin/list-shows', icon: ListIcon},
//         { name: 'List Bookings', path: '/admin/list-bookings', icon: ListCollapseIcon },
//     ]

//   return (
//     <div className='h-[calc(100vh-64px)] md:flex flex-col items-center pt-8 max-w-13 md:max-w-60 w-full border-r border-gray-300/20 text-sm'>
//       <img className='h-9 md:h-14 w-9 md:w-14 rounded-full mx-auto' src={user.imageUrl} alt='sidebar' />
//       <p className='mt-2 text-base max-md:hidden'>{user.firstName} {user.lastName}</p>
//       <div className='w-full'>
//         {adminNavlinks.map((link, index)=>(
//             <NavLink key={index} to={link.path} end className={({isActive}) => `relative flex items-center max-md:justify-center gap-2 w-full py-2.5 min-md:pl-10 first:mt-6 text-gray-400 ${isActive && 'bg-primary/15 text-primary group'}`}>
//                 {({ isActive }) => (
//                     <>
//                         <link.icon className='w-5 h-5' />
//                         <p className='max-md:hidden'>{link.name}</p>
//                         <span className={`w-1.5 h-10 rounded-l right-0 absolute ${isActive && 'bg-primary'}`} />
//                     </>
//                 )}
//             </NavLink>
//         ))}
//       </div>
//     </div>
//   )
// }

// export default AdminSidebar


import React from 'react'
import { CalendarPlusIcon, ClapperboardIcon, LayoutDashboardIcon, TicketCheckIcon, Clock3Icon } from 'lucide-react'
import { NavLink } from 'react-router-dom'

const AdminSidebar = () => {
    const adminNavlinks = [
        { name: 'Dashboard', mobileName: 'Dashboard', path: '/admin', icon: LayoutDashboardIcon},
        { name: 'Add Shows', mobileName: 'Add Shows', path: '/admin/add-shows', icon: CalendarPlusIcon},
        { name: 'List Shows', mobileName: 'List Shows', path: '/admin/list-shows', icon: ClapperboardIcon},
        { name: 'Upcoming', mobileName: 'Upcoming', path: '/admin/upcoming', icon: Clock3Icon},
        { name: 'List Bookings', mobileName: 'Bookings', path: '/admin/list-bookings', icon: TicketCheckIcon },
    ]

  return (
    <nav aria-label='Admin navigation' className='flex w-full shrink-0 items-center border-b border-gray-700/60 bg-slate-900 px-2 py-2 text-sm text-white select-none md:h-[calc(100vh-5.5rem)] md:w-60 md:flex-col md:items-stretch md:border-b-0 md:border-r md:bg-slate-950 md:px-0 md:pt-4'>
      <div className='flex min-w-0 flex-1 items-stretch justify-around md:w-full md:flex-col md:justify-start md:gap-1.5'>
        {adminNavlinks.map((link, index)=>(
            <NavLink 
              key={index} 
              to={link.path} 
              end 
              className={({isActive}) => `relative flex min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-lg px-1 py-2 text-[10px] leading-tight text-center text-gray-400 transition-colors md:mx-3 md:w-auto md:flex-none md:flex-row md:justify-start md:gap-3 md:rounded-xl md:px-4 md:py-3 md:text-left md:text-sm ${isActive ? 'bg-primary/15 text-primary font-medium md:bg-gradient-to-r md:from-primary md:to-pink-500 md:text-white md:shadow-lg md:shadow-primary/20' : 'hover:bg-gray-800/50 md:hover:bg-white/5'}`}
            >
                {({ isActive }) => (
                    <>
                        <link.icon className={`h-5 w-5 shrink-0 transition-colors ${isActive ? 'md:drop-shadow-sm' : ''}`} />
                        <p className='max-w-full truncate md:whitespace-nowrap'>
                            <span className='md:hidden'>{link.mobileName}</span>
                            <span className='hidden md:inline'>{link.name}</span>
                        </p>
                        {isActive && <span className='absolute bottom-0 h-0.5 w-8 rounded-t bg-primary md:hidden' />}
                    </>
                )}
            </NavLink>
        ))}
      </div>
    </nav>
  )
}

export default AdminSidebar
