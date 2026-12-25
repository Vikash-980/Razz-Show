import React, { useEffect, useState } from 'react'
import Loading from '../../components/Loading';
import Title from '../../components/admin/Title';
import { dateFormat } from '../../lib/dateFormat';
import { useAppContext } from '../../context/AppContext';

const ListBookings = () => {

    const currency = import.meta.env.VITE_CURRENCY

    const {axios, getToken, user } = useAppContext()
    

    const [bookings, setBookings] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    const getAllBookings = async () => {
        try {
            const {data} = await axios.get("/api/admin/all-bookings", {
                headers: {Authorization: `Bearer ${await getToken()}`}
            });
            setBookings(data.bookings)
        } catch (error) {
            console.error(error);
        }
        setIsLoading(false)
    };

    useEffect(() => {
        if(user){
            getAllBookings();
        }
    }, [user]);

  return !isLoading ?  (
    <>
      <Title text1="List" text2="Bookings" />
      <div className='mt-6 space-y-3 md:hidden'>
        {bookings.map((item, index) => (
            <article key={item._id || index} className='rounded-lg border border-primary/20 bg-primary/5 p-3'>
                <div className='flex items-start justify-between gap-3'>
                    <h2 className='min-w-0 font-medium'>{item.user?.name || 'Unknown User'}</h2>
                    <span className='shrink-0 font-medium text-primary'>{currency} {item.amount || 0}</span>
                </div>
                <p className='mt-2 text-sm text-gray-300'>{item.show?.movie?.title || 'Unknown Movie'}</p>
                <p className='mt-1 text-xs text-gray-400'>{dateFormat(item.show?.showDateTime)}</p>
                <p className='mt-2 break-words text-sm text-gray-300'>
                    Seats: {Object.keys(item.bookedSeats || {}).map(seat => item.bookedSeats[seat]).join(", ") || 'None'}
                </p>
            </article>
        ))}
      </div>
      <div className='mt-6 hidden max-w-4xl overflow-x-auto md:block'>
        <table className='w-full border-collapse rounded-md overflow-hidden text-nowrap'>
            <thead>
                <tr className='bg-primary/20 text-left text-white'>
                    <th className='p-2 font-medium pl-5'>User Name</th>
                    <th className='p-2 font-medium'>Movie Name</th>
                    <th className='p-2 font-medium'>Show Time</th>
                    <th className='p-2 font-medium'>Seats</th>
                    <th className='p-2 font-medium'>Amount</th>
                </tr>
            </thead>
            <tbody className='text-sm font-light'>
                {bookings.map((item, index) => (
                    <tr key={index} className='border-b border-primary/20 bg-primary/5 even:bg-primary/10'>
                        <td className='p-2 min-w-45 pl-5'>{item.user?.name || 'Unknown User'}</td>
                        <td className='p-2'>{item.show?.movie?.title || 'Unknown Movie'}</td>
                        <td className='p-2'>{dateFormat(item.show?.showDateTime)}</td>
                        <td className='p-2'>{Object.keys(item.bookedSeats || {}).map(seat => item.bookedSeats[seat]).join(", ")}</td>
                        <td className='p-2'>{currency} {item.amount || 0}</td>
                    </tr>
                ))}
            </tbody>
        </table>
      </div>
    </>
  ) : <Loading />
}

export default ListBookings