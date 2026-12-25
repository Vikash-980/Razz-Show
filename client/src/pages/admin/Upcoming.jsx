import React, { useEffect, useState } from 'react'
import { Edit3Icon, PlusIcon, Trash2Icon, XIcon } from 'lucide-react'
import toast from 'react-hot-toast'
import Loading from '../../components/Loading'
import Title from '../../components/admin/Title'
import { useAppContext } from '../../context/AppContext'

const emptyEdit = {
  title: '',
  release_date: '',
  runtime: '',
  vote_average: '',
  overview: '',
  poster_path: '',
  backdrop_path: ''
}

const Upcoming = () => {
  const { axios, getToken, user, image_base_url } = useAppContext()
  const [movies, setMovies] = useState([])
  const [nowPlaying, setNowPlaying] = useState([])
  const [loading, setLoading] = useState(true)
  const [showPicker, setShowPicker] = useState(false)
  const [addingId, setAddingId] = useState(null)
  const [editing, setEditing] = useState(null)
  const [saving, setSaving] = useState(false)

  const authHeaders = async () => ({
    headers: { Authorization: `Bearer ${await getToken()}` }
  })

  const fetchUpcoming = async () => {
    const { data } = await axios.get('/api/admin/upcoming', await authHeaders())
    if (data.success) setMovies(data.movies)
  }

  const fetchNowPlaying = async () => {
    const { data } = await axios.get('/api/show/now-playing', await authHeaders())
    if (data.success) setNowPlaying(data.movies)
  }

  useEffect(() => {
    if (!user) return
    Promise.all([fetchUpcoming(), fetchNowPlaying()])
      .catch((error) => {
        console.error(error)
        toast.error(error.response?.data?.message || 'Failed to load upcoming movies')
      })
      .finally(() => setLoading(false))
  }, [user])

  const addMovie = async (movieId) => {
    try {
      setAddingId(movieId)
      const { data } = await axios.post('/api/admin/upcoming', { movieId }, await authHeaders())
      if (!data.success) {
        toast.error(data.message)
        return
      }
      setMovies((current) => [...current, data.movie].sort((a, b) => a.release_date.localeCompare(b.release_date)))
      toast.success(data.message)
      setShowPicker(false)
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to add upcoming movie')
    } finally {
      setAddingId(null)
    }
  }

  const openEdit = (movie) => {
    setEditing({
      ...emptyEdit,
      ...movie,
      runtime: String(movie.runtime || ''),
      vote_average: String(movie.vote_average || '')
    })
  }

  const saveEdit = async () => {
    try {
      setSaving(true)
      const { data } = await axios.patch(
        `/api/admin/upcoming/${editing._id}`,
        {
          title: editing.title,
          overview: editing.overview,
          poster_path: editing.poster_path,
          backdrop_path: editing.backdrop_path,
          release_date: editing.release_date,
          runtime: editing.runtime,
          vote_average: editing.vote_average
        },
        await authHeaders()
      )
      if (!data.success) {
        toast.error(data.message)
        return
      }
      setMovies((current) => current.map((movie) => movie._id === editing._id ? data.movie : movie))
      toast.success(data.message)
      setEditing(null)
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update upcoming movie')
    } finally {
      setSaving(false)
    }
  }

  const deleteMovie = async (movie) => {
    if (!window.confirm(`Delete "${movie.title}" from Upcoming?`)) return
    try {
      const { data } = await axios.delete(`/api/admin/upcoming/${movie._id}`, await authHeaders())
      if (!data.success) {
        toast.error(data.message)
        return
      }
      setMovies((current) => current.filter((item) => item._id !== movie._id))
      toast.success(data.message)
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete upcoming movie')
    }
  }

  if (loading) return <Loading />

  return (
    <>
      <div className='flex items-center justify-between gap-3'>
        <Title text1="Manage" text2="Upcoming" />
        <button
          type='button'
          onClick={() => setShowPicker(true)}
          className='flex shrink-0 items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium hover:bg-primary-dull'
        >
          <PlusIcon className='h-4 w-4' />
          Add Movie
        </button>
      </div>

      {movies.length > 0 ? (
        <div className='mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3'>
          {movies.map((movie) => (
            <article key={movie._id} className='overflow-hidden rounded-xl border border-white/10 bg-slate-900/70'>
              <img
                src={movie.backdrop_path ? image_base_url + movie.backdrop_path : movie.poster_path ? image_base_url + movie.poster_path : ''}
                alt={movie.title}
                className='h-40 w-full object-cover'
              />
              <div className='p-4'>
                <h2 className='truncate font-medium'>{movie.title}</h2>
                <p className='mt-1 text-sm text-gray-400'>{movie.release_date || 'Release date TBD'} • {movie.runtime ? `${movie.runtime} min` : 'Runtime TBD'}</p>
                <div className='mt-4 flex gap-2'>
                  <button type='button' onClick={() => openEdit(movie)} className='flex flex-1 items-center justify-center gap-2 rounded-lg bg-white/10 px-3 py-2 text-sm hover:bg-white/15'>
                    <Edit3Icon className='h-4 w-4' /> Edit
                  </button>
                  <button type='button' onClick={() => deleteMovie(movie)} className='flex flex-1 items-center justify-center gap-2 rounded-lg bg-red-500/15 px-3 py-2 text-sm text-red-300 hover:bg-red-500/25'>
                    <Trash2Icon className='h-4 w-4' /> Delete
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className='mt-6 rounded-xl border border-dashed border-white/15 py-16 text-center text-gray-400'>
          Abhi koi upcoming movie nahi hai.
        </div>
      )}

      {showPicker && (
        <div className='fixed inset-0 z-[70] flex items-center justify-center bg-black/70 p-4'>
          <div className='max-h-[85vh] w-full max-w-4xl overflow-hidden rounded-2xl border border-white/10 bg-slate-950'>
            <div className='flex items-center justify-between border-b border-white/10 px-5 py-4'>
              <h2 className='font-medium'>Choose Upcoming Movie</h2>
              <button type='button' aria-label='Close' onClick={() => setShowPicker(false)} className='rounded p-1 text-gray-400 hover:bg-white/10 hover:text-white'>
                <XIcon className='h-5 w-5' />
              </button>
            </div>
            <div className='max-h-[70vh] overflow-y-auto p-4'>
              <div className='grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4'>
                {nowPlaying.map((movie) => {
                  const alreadyAdded = movies.some((item) => item.movieId === String(movie.id))
                  return (
                    <button
                      type='button'
                      key={movie.id}
                      disabled={alreadyAdded || addingId === movie.id}
                      onClick={() => addMovie(movie.id)}
                      className='overflow-hidden rounded-xl border border-white/10 bg-slate-900 text-left disabled:cursor-not-allowed disabled:opacity-50'
                    >
                      <img src={movie.poster_path ? image_base_url + movie.poster_path : ''} alt={movie.title} className='h-48 w-full object-cover sm:h-56' />
                      <div className='p-3'>
                        <p className='truncate text-sm font-medium'>{movie.title}</p>
                        <p className='mt-1 text-xs text-gray-400'>{alreadyAdded ? 'Already added' : movie.release_date}</p>
                      </div>
                    </button>
                  )
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {editing && (
        <div className='fixed inset-0 z-[70] flex items-center justify-center bg-black/70 p-4'>
          <div className='max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-white/10 bg-slate-950 p-5'>
            <div className='mb-5 flex items-center justify-between'>
              <h2 className='text-lg font-medium'>Edit Upcoming Movie</h2>
              <button type='button' aria-label='Close' onClick={() => setEditing(null)} className='rounded p-1 text-gray-400 hover:bg-white/10 hover:text-white'>
                <XIcon className='h-5 w-5' />
              </button>
            </div>
            <div className='space-y-4'>
              {[
                ['title', 'Movie title'],
                ['release_date', 'Release date'],
                ['runtime', 'Runtime (minutes)'],
                ['vote_average', 'Rating'],
                ['poster_path', 'Poster path'],
                ['backdrop_path', 'Backdrop path']
              ].map(([field, label]) => (
                <label key={field} className='block'>
                  <span className='mb-1 block text-sm text-gray-300'>{label}</span>
                  <input
                    type={field === 'runtime' || field === 'vote_average' ? 'number' : 'text'}
                    value={editing[field]}
                    onChange={(event) => setEditing((current) => ({ ...current, [field]: event.target.value }))}
                    className='w-full rounded-lg border border-gray-600 bg-slate-900 px-3 py-2 outline-none focus:border-primary'
                  />
                </label>
              ))}
              <label className='block'>
                <span className='mb-1 block text-sm text-gray-300'>Overview</span>
                <textarea
                  rows='4'
                  value={editing.overview}
                  onChange={(event) => setEditing((current) => ({ ...current, overview: event.target.value }))}
                  className='w-full resize-y rounded-lg border border-gray-600 bg-slate-900 px-3 py-2 outline-none focus:border-primary'
                />
              </label>
            </div>
            <div className='mt-6 flex justify-end gap-3'>
              <button type='button' onClick={() => setEditing(null)} className='rounded-lg border border-white/10 px-4 py-2 text-sm hover:bg-white/5'>Cancel</button>
              <button type='button' disabled={saving} onClick={saveEdit} className='rounded-lg bg-primary px-5 py-2 text-sm font-medium hover:bg-primary-dull disabled:opacity-50'>
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

export default Upcoming
