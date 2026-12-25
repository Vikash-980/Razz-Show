import React from 'react'
import { assets } from '../../assets/assets'
import { HomeIcon, TicketPlus } from 'lucide-react'
import { UserButton } from '@clerk/clerk-react'
import { Link, useNavigate } from 'react-router-dom'

const AdminNavbar = () => {
  const navigate = useNavigate()

  return (
    <header className='sticky top-0 z-50 grid h-20 grid-cols-[1fr_auto_1fr] items-center border-b border-gray-300/30 bg-slate-950 px-3 text-white md:h-22 md:px-10'>
      <Link to='/' aria-label='Go to home' className='justify-self-start transition-transform duration-300 hover:scale-105'>
        <img src={assets.logo1} alt='RazzShow' className='w-20 md:w-24 h-10 object-contain' />
      </Link>
      <div className='flex flex-col items-center min-w-0'>
        <h1 className='admin-welcome rounded-full border border-primary/50 bg-white/5 px-4 sm:px-6 py-1 text-xs sm:text-sm md:text-base font-bold tracking-wide text-center text-transparent bg-gradient-to-r from-white via-rose-200 to-primary bg-clip-text shadow-[0_0_16px_rgba(248,69,101,0.12)]'>
          Welcome to RazzShow
        </h1>
        <div className='welcome-tagline-viewport mt-1 w-full max-w-56 overflow-hidden text-center'>
          <p className='welcome-tagline text-[8px] sm:text-[10px] tracking-[0.08em] sm:tracking-[0.16em] text-gray-400 whitespace-nowrap'>
            YOUR NEXT FAVORITE MOVIE STARTS HERE
          </p>
        </div>
      </div>
      <div className='justify-self-end'>
        <UserButton appearance={{ elements: { avatarBox: 'h-9 w-9 md:h-10 md:w-10' } }}>
          <UserButton.MenuItems>
            <UserButton.Action
              label='Home'
              labelIcon={<HomeIcon width={15} />}
              onClick={() => navigate('/')}
            />
            <UserButton.Action
              label='My Bookings'
              labelIcon={<TicketPlus width={15} />}
              onClick={() => navigate('/my-bookings')}
            />
          </UserButton.MenuItems>
        </UserButton>
      </div>
    </header>
  )
}

export default AdminNavbar


