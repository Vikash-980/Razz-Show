import React, { useEffect, useMemo, useState } from 'react'
import BlurCircle from '../components/BlurCircle'
import MovieCard from '../components/MovieCard'
import { useAppContext } from '../context/AppContext'

const Releases = () => {
  const { shows, axios } = useAppContext()
  const [activeFilter, setActiveFilter] = useState('all')
  const [upcoming, setUpcoming] = useState([])

  useEffect(() => {
    const fetchUpcoming = async () => {
      try {
        const { data } = await axios.get('/api/show/upcoming')
        setUpcoming(data.success ? data.movies : [])
      } catch (error) {
        console.error(error)
        setUpcoming([])
      }
    }
    fetchUpcoming()
  }, [axios])

  const released = useMemo(
    () => [...shows]
      .sort((a, b) => new Date(b.release_date) - new Date(a.release_date))
      .filter((movie) => !upcoming.some((item) => item._id === movie._id)),
    [shows, upcoming]
  )
  const sortedUpcoming = useMemo(
    () => [...upcoming].sort((a, b) => new Date(a.release_date) - new Date(b.release_date)),
    [upcoming]
  )

  const visibleMovies =
    activeFilter === 'upcoming'
      ? sortedUpcoming.slice(0, 2)
      : activeFilter === 'released'
        ? released
        : [...sortedUpcoming, ...released]

  return (
    <div className='relative my-28 sm:my-32 md:my-40 mb-40 sm:mb-60 px-4 sm:px-6 md:px-16 lg:px-40 xl:px-25 min-h-[80vh] overflow-hidden'>
      <BlurCircle top='150px' left='0px' />
      <BlurCircle bottom='50px' right='50px' />

      <h1 className='text-2xl sm:text-3xl font-semibold mb-6'>Releases</h1>
      {sortedUpcoming.length > 0 || shows.length > 0 ? (
        <>
          <div className='mb-8 w-full overflow-x-auto no-scrollbar'>
            <div className='inline-flex min-w-full rounded-xl border border-white/10 bg-[#15121f]/80 p-1 sm:min-w-0'>
              {[
                { key: 'all', label: 'All Releases' },
                { key: 'upcoming', label: 'Upcoming' },
                { key: 'released', label: 'Recently Released' }
              ].map((filter) => (
                <button
                  type='button'
                  key={filter.key}
                  onClick={() => setActiveFilter(filter.key)}
                  className={`flex-1 whitespace-nowrap rounded-lg px-4 py-2.5 text-sm transition sm:flex-none ${
                    activeFilter === filter.key
                      ? 'bg-primary text-white'
                      : 'text-gray-400 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  {filter.label}
                </button>
              ))}
            </div>
          </div>

          {visibleMovies.length > 0 ? (
            <div className={activeFilter === 'upcoming'
              ? 'grid grid-cols-1 justify-items-center gap-6 sm:grid-cols-2 sm:justify-items-start'
              : 'flex flex-wrap max-sm:justify-center gap-8'}>
              {visibleMovies.map((movie) => (
                <MovieCard
                  movie={movie}
                  featured={activeFilter === 'upcoming'}
                  key={movie._id}
                />
              ))}
            </div>
          ) : (
            <h2 className='text-xl font-medium text-gray-400'>Is category me koi release available nahi hai.</h2>
          )}
        </>
      ) : (
        <h2 className='text-xl font-medium text-gray-400'>Abhi koi release available nahi hai.</h2>
      )}
    </div>
  )
}

export default Releases
