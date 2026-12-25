import React, { useMemo, useState } from 'react'
import { ChevronDown, MapPin } from 'lucide-react'
import BlurCircle from '../components/BlurCircle'
import MovieCard from '../components/MovieCard'
import { useAppContext } from '../context/AppContext'

const Theaters = () => {
  const { shows } = useAppContext()
  const [selectedLocation, setSelectedLocation] = useState('')
  const [isLocationMenuOpen, setIsLocationMenuOpen] = useState(false)

  const locations = useMemo(() => {
    const uniqueLocations = new Map()

    shows.forEach((movie) => {
      ;(movie.locations || []).forEach((location) => {
        const name = String(location).trim()
        if (name) uniqueLocations.set(name.toLowerCase(), name)
      })
    })

    return Array.from(uniqueLocations.entries()).map(([key, name]) => ({
      key,
      name
    }))
  }, [shows])

  const visibleMovies = selectedLocation
    ? shows.filter((movie) =>
        (movie.locations || []).some(
          (location) => String(location).trim().toLowerCase() === selectedLocation
        )
      )
    : shows

  return (
    <div className='relative my-28 sm:my-32 md:my-40 mb-40 sm:mb-60 px-4 sm:px-6 md:px-16 lg:px-40 xl:px-25 min-h-[80vh] overflow-hidden'>
      <BlurCircle top='150px' left='0px' />
      <BlurCircle bottom='50px' right='50px' />

      <div className='mb-6 flex items-end justify-between gap-4'>
        <div>
          <p className='text-sm text-primary mb-1'>Now Showing</p>
          <h1 className='text-2xl sm:text-3xl font-semibold'>Theaters</h1>
        </div>
        {selectedLocation && (
          <p className='hidden text-sm text-gray-400 sm:block'>
            {visibleMovies.length} {visibleMovies.length === 1 ? 'movie' : 'movies'}
          </p>
        )}
      </div>

      {locations.length > 0 ? (
        <>
          <div className='mb-8 rounded-2xl border border-white/10 bg-[#15121f]/80 p-3 sm:p-4'>
            <div className='mb-3 flex items-center justify-between px-1'>
              <p className='text-sm font-medium text-gray-200'>Choose location</p>
              <p className='text-xs text-gray-400'>{locations.length} locations</p>
            </div>

            <div className='relative sm:hidden'>
              <button
                type='button'
                aria-haspopup='listbox'
                aria-expanded={isLocationMenuOpen}
                onClick={() => setIsLocationMenuOpen((open) => !open)}
                className={`flex h-12 w-full items-center justify-between rounded-xl border px-4 text-sm text-white outline-none transition ${
                  isLocationMenuOpen
                    ? 'border-primary bg-[#24202f]'
                    : 'border-white/10 bg-[#24202f]'
                }`}
              >
                <span className='flex min-w-0 items-center gap-2'>
                  <MapPin className='h-4 w-4 shrink-0 text-primary' />
                  <span className='truncate'>
                    {selectedLocation
                      ? locations.find((location) => location.key === selectedLocation)?.name || 'All Theaters'
                      : 'All Theaters'}
                  </span>
                </span>
                <ChevronDown className={`h-4 w-4 shrink-0 text-gray-400 transition ${isLocationMenuOpen ? 'rotate-180' : ''}`} />
              </button>

              {isLocationMenuOpen && (
                <div
                  role='listbox'
                  aria-label='Theater locations'
                  className='mt-2 max-h-72 w-full overflow-y-auto rounded-xl border border-white/10 bg-[#1d1928] p-2'
                >
                  <button
                    type='button'
                    role='option'
                    aria-selected={!selectedLocation}
                    onClick={() => {
                      setSelectedLocation('')
                      setIsLocationMenuOpen(false)
                    }}
                    className={`flex w-full items-center gap-2 rounded-lg px-3 py-3 text-left text-sm ${
                      !selectedLocation ? 'bg-primary text-white' : 'text-gray-200 hover:bg-white/10'
                    }`}
                  >
                    <MapPin className='h-4 w-4 shrink-0' />
                    All Theaters
                  </button>
                  {locations.map((location) => (
                    <button
                      type='button'
                      role='option'
                      aria-selected={selectedLocation === location.key}
                      key={location.key}
                      onClick={() => {
                        setSelectedLocation(location.key)
                        setIsLocationMenuOpen(false)
                      }}
                      className={`mt-1 flex w-full items-center gap-2 rounded-lg px-3 py-3 text-left text-sm ${
                        selectedLocation === location.key
                          ? 'bg-primary text-white'
                          : 'text-gray-200 hover:bg-white/10'
                      }`}
                    >
                      <MapPin className='h-4 w-4 shrink-0' />
                      {location.name}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className='hidden max-h-28 flex-wrap gap-2 overflow-y-auto sm:flex'>
              <button
                type='button'
                onClick={() => setSelectedLocation('')}
                className={`rounded-full px-4 py-2 text-sm transition ${
                  !selectedLocation
                    ? 'bg-primary text-white'
                    : 'border border-white/10 bg-white/5 text-gray-300 hover:bg-white/10'
                }`}
              >
                All Theaters
              </button>
              {locations.map((location) => (
                <button
                  type='button'
                  key={location.key}
                  onClick={() => setSelectedLocation(location.key)}
                  className={`rounded-full px-4 py-2 text-sm transition ${
                    selectedLocation === location.key
                      ? 'bg-primary text-white'
                      : 'border border-white/10 bg-white/5 text-gray-300 hover:bg-white/10'
                  }`}
                >
                  {location.name}
                </button>
              ))}
            </div>
          </div>

          {visibleMovies.length > 0 ? (
            <div className='flex flex-wrap max-sm:justify-center gap-8'>
              {visibleMovies.map((movie) => (
                <MovieCard movie={movie} key={movie._id} />
              ))}
            </div>
          ) : (
            <h2 className='text-xl font-medium text-gray-400'>Is theater par koi movie available nahi hai.</h2>
          )}
        </>
      ) : (
        <h2 className='text-xl font-medium text-gray-400'>Abhi koi theater available nahi hai.</h2>
      )}
    </div>
  )
}

export default Theaters
