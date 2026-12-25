import React, { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import Loading from '../components/Loading'
import BlurCircle from '../components/BlurCircle'
import timeFormat from '../lib/TimeFormat'
import { dateFormat } from '../lib/dateFormat'
import { useAppContext } from '../context/AppContext'
import toast from 'react-hot-toast'

const MyBookings = () => {
  const currency = import.meta.env.VITE_CURRENCY

  const {axios, getToken, user, image_base_url} = useAppContext()
  const location = useLocation()
  const navigate = useNavigate()

  const [bookings, setBookings] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [now, setNow] = useState(0)

  useEffect(() => {
    const initialUpdate = window.setTimeout(() => setNow(Date.now()), 0)
    const timer = window.setInterval(() => setNow(Date.now()), 10000)
    return () => {
      window.clearTimeout(initialUpdate)
      window.clearInterval(timer)
    }
  }, [])

  useEffect(() => {
    if(!user) return

    let isActive = true
    const loadBookings = async () => {
      setIsLoading(true)
      const paymentStatus = new URLSearchParams(location.search).get('payment')

      try {
        const headers = {Authorization: `Bearer ${await getToken()}`}

        if(paymentStatus){
          try {
            const {data} = await axios.post('/api/booking/payment-return', {
              bookingId: new URLSearchParams(location.search).get('booking_id'),
              sessionId: new URLSearchParams(location.search).get('session_id'),
              paymentStatus
            }, {headers})

            if(data.success && data.isPaid){
              toast.success('Payment successful. Your booking is confirmed.')
            } else if(!data.success){
              toast.error(data.message)
            }
          } catch (error) {
            console.error('Payment verification failed:', error)
            toast.error(error.response?.data?.message || 'Unable to verify payment.')
          }
        }

        const {data} = await axios.get('/api/user/bookings', {headers})
        if(data.success){
          setBookings(data.bookings)
        } else{
          toast.error(data.message)
        }

        if(paymentStatus){
          navigate('/my-bookings', {replace: true})
        }
      } catch (error) {
        console.error('Error loading bookings:', error)
        toast.error(error.response?.data?.message || 'Unable to load bookings.')
      } finally {
        if(isActive) setIsLoading(false)
      }
    }

    loadBookings()
    return () => { isActive = false }
  }, [user, location.search, axios, getToken, navigate])

  return !isLoading ? (
    <div className='relative px-4 sm:px-6 md:px-16 lg:px-40 pt-30 md:pt-40 min-h-[80vh]'>
      <BlurCircle top='100px' left='min(100px, calc(100% - 232px))' />
      <div>
        <BlurCircle bottom='0px' left='min(600px, calc(100% - 232px))' />
      </div>
      <h1 className='text-lg font-semibold mb-4'>My Bookings</h1>

      {bookings.map((item,index)=>(
        <div key={index} className='grid w-full max-w-3xl min-w-0 grid-cols-[4rem_minmax(0,1fr)] items-center gap-x-3 gap-y-3 rounded-lg border border-primary/20 bg-primary/8 p-2 sm:grid-cols-[5rem_minmax(0,1fr)] md:flex md:items-stretch md:justify-between'>
            <img src={image_base_url + item.show.movie.poster_path} alt='' className='w-full aspect-[2/3] rounded object-cover object-bottom sm:w-20 md:w-36 md:shrink-0' />
            <div className='flex min-w-0 flex-col justify-center gap-1 md:flex-1 md:p-3'>
              <p className='text-base font-semibold break-words sm:text-lg'>{item.show.movie.title}</p>
              <p className='text-xs text-gray-400 sm:text-sm'>{timeFormat(item.show.movie.runtime)}</p>
              <p className='text-xs text-gray-400 sm:text-sm'>{dateFormat(item.show.showDateTime)}</p>
            </div>

          <div className='col-span-2 flex min-w-0 flex-col gap-2 border-t border-primary/20 pt-3 md:ml-auto md:min-w-48 md:justify-between md:gap-0 md:border-0 md:pt-0 md:text-right'>
             <div className='flex flex-wrap items-center justify-between gap-x-3 gap-y-2 md:justify-end'>
              <p className='text-lg font-semibold sm:text-2xl'>{currency}{item.amount}</p>
              {item.isPaid ? (
                <span className='rounded-full bg-green-500/15 px-3 py-1.5 text-xs font-medium text-green-400 sm:px-4 sm:text-sm'>
                  Paid
                </span>
              ) : item.paymentLink && item.paymentReturnedAt
                && now >= new Date(item.paymentReturnedAt).getTime()
                && now - new Date(item.paymentReturnedAt).getTime() < 10 * 60 * 1000 ? (
                <button
                  type='button'
                  onClick={() => window.location.assign(item.paymentLink)}
                  className="bg-primary px-4 py-1.5 text-sm rounded-full font-medium cursor-pointer"
                >
                  Pay Now
                </button>
              ) : null}
             </div>
             <div className='text-sm'>
               <p><span className='text-gray-400'>Total Ticket:</span> {item.bookedSeats.length}</p>
               <p className='break-words'><span className='text-gray-400'>Seat Number:</span> {item.bookedSeats.join(", ")}</p>
             </div>
          </div>
        </div>
      ))}

    </div>
  ) : <Loading />
}

export default MyBookings
