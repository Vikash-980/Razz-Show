import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { assets } from '../assets/assets'
import { MenuIcon, SearchIcon, ShieldIcon, TicketPlus, XIcon } from 'lucide-react'
import { useClerk, UserButton, useUser } from '@clerk/clerk-react'
import { useAppContext } from '../context/AppContext'

const Navbar = () => {

    const [isOpen, setIsOpen] = useState(false)
    const [isSearchOpen, setIsSearchOpen] = useState(false)
    const [searchQuery, setSearchQuery] = useState('')
    const {user} = useUser()
    const {openSignIn} = useClerk()

    const navigate = useNavigate()

    const {favoriteMovies, isAdmin, shows} = useAppContext()
    const normalizedQuery = searchQuery.trim().toLowerCase()
    const searchResults = normalizedQuery
        ? shows.flatMap(movie => {
            const matchingLocations = (movie.locations || []).filter(location =>
                location.toLowerCase().includes(normalizedQuery)
            )
            const titleMatches = (movie.title || '').toLowerCase().includes(normalizedQuery)

            return titleMatches || matchingLocations.length > 0
                ? [{...movie, matchingLocations}]
                : []
        })
        : []


  return (
    <div className='fixed top-0 left-0 z-50 w-full flex items-center justify-between px-4 sm:px-6 md:px-16 lg:px-36 py-2.5 bg-[#15121f]/95 backdrop-blur-md border-b border-primary/30 shadow-lg shadow-black/20'>
        <Link to='/' className='shrink-0'>
        <img src={assets.logo1} alt='RazzShow logo' className='w-24 h-auto object-contain' />
        </Link>
        <div className={`max-md:absolute max-md:top-0 max-md:left-0 max-md:font-medium max-md:text-lg z-50 flex flex-col
                      md:flex-row items-center max-md:justify-center gap-8 md:px-8 py-3 max-md:h-screen
                      md:rounded-full max-md:bg-[#15121f]/98 md:bg-white/10 md:border border-gray-300/20 backdrop-blur-xl overflow-hidden transition-[width] duration-300 ${isOpen ? 'max-md:w-full' : 'max-md:w-0'} `} >
            <button
                type='button'
                aria-label='Close navigation menu'
                onClick={() => setIsOpen(false)}
                className='md:hidden absolute top-6 right-6 grid h-10 w-10 place-items-center rounded-md hover:bg-white/10'
            >
                <XIcon className='w-6 h-6' />
            </button>
            <Link  onClick={()=> {scrollTo(0,0); setIsOpen(false)}} to='/'>Home</Link>
            <Link  onClick={()=> {scrollTo(0,0); setIsOpen(false)}} to='/movies'>Movies</Link>
            <Link  onClick={()=> {scrollTo(0,0); setIsOpen(false)}} to='/theaters'>Theaters</Link>
            <Link  onClick={()=> {scrollTo(0,0); setIsOpen(false)}} to='/releases'>Releases</Link>
            {favoriteMovies.length > 0 && <Link  onClick={()=> {scrollTo(0,0); setIsOpen(false)}} to='/favorite'>Favorite</Link>}

        </div>
        <div className='flex shrink-0 items-center gap-2 sm:gap-3 md:gap-8'>
            <button type='button' aria-label='Search movies or locations' onClick={() => setIsSearchOpen((open) => !open)} className='p-2 rounded-full hover:bg-white/10 transition cursor-pointer'>
                <SearchIcon className='w-5 h-5 md:w-6 md:h-6' />
            </button>
            {
                !user ? (
                    <button onClick={openSignIn} className='px-4 py-1 sm:px-7 sm:py-2 bg-primary hover:bg-primary-dull transition rounded-full font-medium cursor-pointer'>Login</button>
                ) : (
                    <UserButton>
                        <UserButton.MenuItems>
                           <UserButton.Action label='My Bookings' labelIcon={<TicketPlus width={15} />} onClick={()=> navigate('/my-bookings')} />
                           {isAdmin && <UserButton.Action label='Admin' labelIcon={<ShieldIcon width={15} />} onClick={()=> navigate('/admin')} />}
                        </UserButton.MenuItems>
                    </UserButton>
                )
            }
            <button type='button' aria-label={isOpen ? 'Close navigation menu' : 'Open navigation menu'} aria-expanded={isOpen} onClick={() => setIsOpen((open) => !open)} className='grid h-9 w-9 shrink-0 place-items-center rounded-md hover:bg-white/10 transition md:hidden'>
                <MenuIcon className='h-6 w-6' />
            </button>
        </div>

        {isSearchOpen && (
            <div className='absolute top-full right-4 md:right-16 lg:right-36 z-50 w-[min(90vw,28rem)] overflow-hidden rounded-xl border border-white/10 bg-[#15121f] shadow-xl shadow-black/40'>
                <div className='flex items-center gap-3 border-b border-white/10 px-4 py-3'>
                    <SearchIcon className='w-5 h-5 shrink-0 text-gray-400' />
                    <input
                        autoFocus
                        type='search'
                        aria-label='Search by movie name or location'
                        value={searchQuery}
                        onChange={(event) => setSearchQuery(event.target.value)}
                        placeholder='Movie name ya location search karein'
                        className='min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-gray-500'
                    />
                    <button type='button' aria-label='Close search' onClick={() => { setIsSearchOpen(false); setSearchQuery('') }} className='rounded p-1 text-gray-400 hover:text-white'>
                        <XIcon className='w-5 h-5' />
                    </button>
                </div>
                {normalizedQuery ? (
                    searchResults.length > 0 ? (
                        <div className='max-h-80 overflow-y-auto p-2'>
                            {searchResults.map(movie => (
                                <button
                                    type='button'
                                    key={movie._id}
                                    onClick={() => {
                                        setIsSearchOpen(false)
                                        setSearchQuery('')
                                        navigate(`/movies/${movie._id}`)
                                        scrollTo(0, 0)
                                    }}
                                    className='flex w-full flex-col items-start gap-1 rounded-lg px-3 py-2 text-left hover:bg-white/10'
                                >
                                    <span className='font-medium'>{movie.title}</span>
                                    <span className='text-xs text-gray-400'>
                                        {movie.matchingLocations.length > 0
                                            ? `Now showing in: ${movie.matchingLocations.join(', ')}`
                                            : 'Movie title match'}
                                    </span>
                                </button>
                            ))}
                        </div>
                    ) : (
                        <p className='px-4 py-4 text-sm text-gray-400'>Is movie ya location par koi movie nahi mili.</p>
                    )
                ) : (
                    <p className='px-4 py-4 text-sm text-gray-400'>Movie ka naam ya location type karein.</p>
                )}
            </div>
        )}
      
    </div>
  )
}

export default Navbar
