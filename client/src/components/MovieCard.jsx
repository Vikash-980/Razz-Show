import { StarIcon } from 'lucide-react'
import React from 'react'
import { useNavigate } from 'react-router-dom'
import { useClerk } from '@clerk/clerk-react'
import timeFormat from '../lib/TimeFormat'
import { useAppContext } from '../context/AppContext'

const MovieCard = ({movie, featured = false}) => {

    const navigate = useNavigate()
    const {openSignIn} = useClerk()
    const {image_base_url, user} = useAppContext()
    const currency = import.meta.env.VITE_CURRENCY
    const handleBuyTickets = () => {
      if (!user) {
        openSignIn({forceRedirectUrl: `/movies/${movie._id}`})
        return
      }

      navigate(`/movies/${movie._id}`)
      scrollTo(0,0)
    }

  return (
    <div className={`flex flex-col justify-between p-3 bg-gray-800 rounded-2xl hover:-translate-y-1 transition duration-300 ${featured ? 'w-full max-w-[26rem]' : 'w-66'}`}>
      <img onClick={() => { navigate(`/movies/${movie?._id}`); scrollTo(0, 0) }} src={image_base_url + movie.backdrop_path} alt='' className={`rounded-lg w-full object-cover object-center cursor-pointer ${featured ? 'h-64 sm:h-72' : 'h-52'}`}></img>
      <div className='flex items-center justify-between gap-2 mt-2'>
        <p className='font-semibold truncate'>{movie.title}</p>
        {Number.isFinite(movie.showPrice) && (
          <p className='shrink-0 text-sm font-semibold text-primary'>{currency}{movie.showPrice}</p>
        )}
      </div>
      <p className='text-sm text-gray-400 mt-2'>
        {new Date(movie.release_date).getFullYear()} • {(movie.genres || []).slice(0,2).map(genre => typeof genre === 'string' ? genre : genre.name).join(" | ")} • {timeFormat(movie.runtime)}
      </p>
      <div className='flex items-center justify-between mt-4 pb-3'>
        <button onClick={handleBuyTickets} className='px-4 py-2 text-xs bg-primary hover:bg-primary-dull transition rounded-full font-medium cursor-pointer'>
            Buy Tickets
        </button>
        <p className='flex items-center gap-1 text-sm text-gray-400 mt-1 pr-1'>
            <StarIcon className='w-4 h-4 text-primary fill-primary' />
            {Number(movie.vote_average || 0).toFixed(1)}
        </p>
      </div>
    </div>
  )
}

export default MovieCard
