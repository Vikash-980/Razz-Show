import React, { useEffect, useState } from 'react'
import Loading from '../../components/Loading';
import Title from '../../components/admin/Title';
import { dateFormat } from '../../lib/dateFormat';
import { useAppContext } from '../../context/AppContext';
import toast from 'react-hot-toast';

const ListShows = () => {

    const {axios, getToken, user, fetchShows } = useAppContext()

    const currency = import.meta.env.VITE_CURRENCY

    const [shows, setShows] = useState([]);
    const [locationEdits, setLocationEdits] = useState({});
    const [savingLocation, setSavingLocation] = useState(null);
    const [loading, setLoading] = useState(true);

    const getAllShows = async () => {
        try {
            const {data} = await axios.get("/api/admin/all-shows", {
                headers: {Authorization: `Bearer ${await getToken()}`}
            });
            setShows(Array.isArray(data.shows) ? data.shows : [])
        } catch (error) {
            console.error(error);
            setShows([])
        }
        setLoading(false);
    }

    const saveLocation = async (showId) => {
        const location = (locationEdits[showId] ?? shows.find(show => show._id === showId)?.location ?? '').trim()
        if(!location){
            toast.error('Please enter a location for the show');
            return;
        }

        try {
            setSavingLocation(showId)
            const {data} = await axios.patch(`/api/admin/shows/${showId}/location`, {location}, {
                headers: {Authorization: `Bearer ${await getToken()}`}
            })
            if(!data.success){
                toast.error(data.message)
                return;
            }

            setShows(current => current.map(show =>
                show._id === showId ? {...show, location: data.location} : show
            ))
            setLocationEdits(current => {
                const updated = {...current}
                delete updated[showId]
                return updated
            })
            toast.success(data.message)
            await fetchShows()
        } catch (error) {
            console.error(error)
            toast.error(error.response?.data?.message || error.message || 'Failed to update show location')
        } finally {
            setSavingLocation(null)
        }
    }

    const renderLocationEditor = (show) => (
        <div className='flex min-w-0 items-center gap-2'>
            <input
                type='text'
                maxLength={100}
                aria-label={`Location for ${show.movie?.title || 'show'}`}
                value={locationEdits[show._id] ?? show.location ?? ''}
                onChange={(event) => setLocationEdits(current => ({...current, [show._id]: event.target.value}))}
                placeholder='City, area, or theater'
                className='min-w-0 flex-1 rounded border border-gray-600 bg-black/20 px-2 py-2 outline-none focus:border-primary md:w-48 md:flex-none md:py-1'
            />
            <button
                type='button'
                onClick={() => saveLocation(show._id)}
                disabled={savingLocation === show._id}
                className='shrink-0 rounded bg-primary px-3 py-2 text-xs font-medium hover:bg-primary-dull disabled:opacity-50 md:py-1'
            >
                {savingLocation === show._id ? 'Saving...' : 'Save'}
            </button>
        </div>
    )

    useEffect(() => {
        if(user){
            getAllShows();
        }
    },[user]);

  return !loading ?  (
    <>
      <Title text1="List" text2="Shows" />
      <div className='mt-6 space-y-3 md:hidden'>
        {shows.map(show => (
            <article key={show._id} className='rounded-lg border border-primary/20 bg-primary/5 p-3'>
                <div className='flex items-start justify-between gap-3'>
                    <h2 className='min-w-0 font-medium'>{show.movie?.title || 'Unknown Movie'}</h2>
                    <span className='shrink-0 text-right text-xs text-gray-400'>{dateFormat(show.showDateTime)}</span>
                </div>
                <div className='mt-3'>
                    <p className='mb-1 text-xs text-gray-400'>Location</p>
                    {renderLocationEditor(show)}
                </div>
                <div className='mt-3 grid grid-cols-2 gap-3 border-t border-white/10 pt-3 text-sm'>
                    <p className='text-gray-300'>Bookings: {Object.keys(show.occupiedSeats || {}).length}</p>
                    <p className='text-right text-gray-300'>Earnings: {currency} {Object.keys(show.occupiedSeats || {}).length * (show.showPrice || 0)}</p>
                </div>
            </article>
        ))}
      </div>
      <div className='mt-6 hidden max-w-4xl overflow-x-auto md:block'>
         <table className='w-full border-collapse rounded-md overflow-hidden text-nowrap'>
            <thead>
                <tr className='bg-primary/20 text-left text-white'>
                    <th className='p-2 font-medium pl-5'>Movie Name</th>
                    <th className='p-2 font-medium'>Location</th>
                    <th className='p-2 font-medium'>Show Time</th>
                    <th className='p-2 font-medium'>Total Booking</th>
                    <th className='p-2 font-medium'>Earnings</th>
                </tr>
            </thead>
            <tbody className='text-sm font-light'>
                {shows.map((show, index) => (
                    <tr key={index} className='border-b border-primary/10 bg-primary/5 even:bg-primary/10'>
                        <td className='p-2 min-w-45 pl-5'>{show.movie?.title || 'Unknown Movie'}</td>
                        <td className='p-2'>{renderLocationEditor(show)}</td>
                        <td className='p-2'>{dateFormat(show.showDateTime)}</td>
                        <td className='p-2'>{Object.keys(show.occupiedSeats || {}).length}</td>
                        <td className='p-2'>{currency} {Object.keys(show.occupiedSeats || {}).length * (show.showPrice || 0)}</td>
                    </tr>
                ))}
            </tbody>
         </table>
      </div>
    </>
  ) : <Loading />
}

export default ListShows
