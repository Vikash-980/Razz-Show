
import React, { useState } from 'react'
import { dummyTrailers } from '../assets/assets'
import BlurCircle from './BlurCircle';
import { PlayCircleIcon } from 'lucide-react';



const TrailersSection = () => {

    const [currentTrailer, setCurrentTrailer] = useState(dummyTrailers[0])

    const selectTrailer = (trailer) => {
        setCurrentTrailer(trailer)
    }

    const openTrailer = () => {
        window.open(currentTrailer.videoUrl, '_blank', 'noopener,noreferrer')
    }

    return (
        <div className='px-6 md:px-16 lg:px-24 xl:px-44 py-44 py-20 overflow-hidden'>
            <p className='text-gray-300 font-medium text-lg max-w-[960px] mx-auto'>Trailers</p>
            <div className='relative mt-6'>
                <BlurCircle top='-100px' right='-100px' />
                <button
                    type='button'
                    onClick={openTrailer}
                    className='mx-auto block max-w-[960px] w-full aspect-video rounded-lg overflow-hidden bg-black cursor-pointer'
                    aria-label='Play trailer'
                >
                    <div className='relative w-full h-full'>
                        <img
                            src={currentTrailer.image}
                            alt='Trailer preview'
                            className='w-full h-full object-cover'
                        />
                        <span className='absolute inset-0 flex items-center justify-center bg-black/20'>
                            <PlayCircleIcon strokeWidth={1.4} className='w-16 h-16 md:w-20 md:h-20 text-white drop-shadow-lg' />
                        </span>
                    </div>
                </button>
            </div>
            <div className='group grid grid-cols-2 sm:grid-cols-4 gap-4 md:gap-8 mt-8 max-w-3xl mx-auto'>
                {dummyTrailers.map((trailer)=>(
                    <div key={trailer.image} className='relative aspect-video group-hover:not-hover:opacity-50 hover:-translate-y-1 duration-300 transition cursor-pointer' onClick={()=>selectTrailer(trailer)}>
                        <img src={trailer.image} alt='trailer' className='rounded-lg w-full h-full object-cover brightness-75' />
                        <PlayCircleIcon strokeWidth={1.6} className='absolute top-1/2 left-1/2 w-5 md:w-8 h-5 md:h-12 transform -translate-x-1/2 -translate-y-1/2' />
                    </div>
                ))}

            </div>
        </div>
    )
}

export default TrailersSection
