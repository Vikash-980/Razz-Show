import axios from "axios"
import Movie from "../models/Movie.js";
import Show from "../models/Show.js";
import Upcoming from "../models/Upcoming.js";


// Api to get now playing movies from TMDB API
export const getNowPlayingMovies = async (req, res) => {
    try {
        const { data } = await axios.get('https://api.themoviedb.org/3/movie/now_playing', {
            headers: { Authorization: `Bearer ${process.env.TMDB_API_KEY}` }
        })
        const movies = data.results;
        res.json({ success: true, movies: movies })
    } catch (error) {
        console.log(error);
        try {
            const databaseMovies = await Movie.find({}).sort({ createdAt: -1 }).lean()
            const movies = databaseMovies.map(movie => ({
                id: movie._id,
                title: movie.title,
                poster_path: movie.poster_path,
                release_date: movie.release_date,
                vote_average: movie.vote_average,
                vote_count: 0
            }))
            res.json({ success: true, movies, fallback: true })
        } catch (databaseError) {
            res.status(500).json({ success: false, message: databaseError.message })
        }
    }
}

// Api to add a new show to the database
export const addShow = async (req, res) => {
    try {
        const { movieId, showInput, showPrice } = req.body
        const location = typeof req.body.location === 'string' ? req.body.location.trim() : ''
        const price = Number(showPrice)

        if (!location) {
            return res.status(400).json({
                success: false,
                message: 'Please enter a location for the show.'
            })
        }
        if (location.length > 100) {
            return res.status(400).json({
                success: false,
                message: 'Show location must be 100 characters or fewer.'
            })
        }

        if (!Number.isInteger(price) || price < 200 || price > 300) {
            return res.status(400).json({
                success: false,
                message: 'Show price must be between ₹200 and ₹300.'
            })
        }

        let movie = await Movie.findById(movieId)

        if (!movie) {
            // Fetch movie details and credits from TMDB API
            const [movieDetailsResponse, movieCreditsResponse] = await Promise.all([
                axios.get(`https://api.themoviedb.org/3/movie/${movieId}`, {
                    headers: { Authorization: `Bearer ${process.env.TMDB_API_KEY}` }
                }),
                axios.get(`https://api.themoviedb.org/3/movie/${movieId}/credits`, {
                    headers: { Authorization: `Bearer ${process.env.TMDB_API_KEY}` }
                })
            ]);
            // const movieApiData = movieDetailsResponse.data;
            // const movieCreditsData = movieCreditsResponse.data;

            // adminController.js (addShow function ke andar)

            const movieApiData = movieDetailsResponse.data;
            const movieCreditsData = movieCreditsResponse.data; // Iska use karna hai

            const movieDetails = {
                _id: movieId,
                title: movieApiData.title,
                overview: movieApiData.overview,
                poster_path: movieApiData.poster_path,
                backdrop_path: movieApiData.backdrop_path,
                genres: movieApiData.genres,

                // ✅ FIX: movieCreditsData se cast uthayein aur unka name + profile path store karein
                casts: movieCreditsData.cast.slice(0, 12).map(actor => ({
                    name: actor.name,
                    profile_path: actor.profile_path || null
                })),

                release_date: movieApiData.release_date,
                original_language: movieApiData.original_language,
                tagline: movieApiData.tagline || "",
                vote_average: movieApiData.vote_average,
                runtime: movieApiData.runtime,
            }

            // const movieDetails = {
            //     _id: movieId,
            //     title: movieApiData.title,
            //     overview: movieApiData.overview,
            //     poster_path: movieApiData.poster_path,
            //     backdrop_path: movieApiData.backdrop_path,
            //     genres: movieApiData.genres,
            //     casts: movieApiData.cast,  // doubt
            //     release_date: movieApiData.release_date,
            //     original_language: movieApiData.original_language,
            //     tagline: movieApiData.tagline || "",
            //     vote_average: movieApiData.vote_average,
            //     runtime: movieApiData.runtime,
            // }

            // Add movie to the database
            movie = await Movie.create(movieDetails);

        }

        const showsToCreate = [];

        if (!Array.isArray(showInput) || showInput.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Select at least one date and time.'
            })
        }

        showInput.forEach(show => {
            const showDate = show?.date
            const times = Array.isArray(show?.time)
                ? show.time
                : (typeof show?.time === 'string' ? [show.time] : [])

            times.forEach((time) => {
                if (!showDate || !time) return

                const dateTime = new Date(`${showDate}T${time}`)
                if (Number.isNaN(dateTime.getTime())) return
                if (dateTime.getTime() <= Date.now()) return

                showsToCreate.push({
                    movie: movieId,
                    showDateTime: dateTime,
                    showPrice: price,
                    location,
                    occupiedSeats: {}
                })
            })
        })

        // const showsToCreate = [];
        // showInput.forEach(show => {
        //     const showDate = show.date;
        //     show.time.forEach((time)=>{
        //         const dateTimeString = `${showDate}T${time}`;
        //         showsToCreate.push({
        //             movie: movieId,
        //             showDateTime: new Date(dateTimeString),
        //             showPrice,
        //             occupiedSeats: {}
        //         })
        //     })
        // });

        if (showsToCreate.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Select valid date and time values.'
            })
        }

        await Show.insertMany(showsToCreate);

        res.json({ success: true, message: 'Show Added successfully.' })

    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message })
    }
}

// Api to get all shows from the database
export const getShows = async (req, res) => {
    try {
        const [movies, upcomingShows] = await Promise.all([
            Movie.find({}).sort({ createdAt: -1 }).lean(),
            Show.find({ showDateTime: { $gte: new Date() } })
                .sort({ showDateTime: 1 })
                .select('movie showPrice location showDateTime')
                .lean()
        ])

        const upcomingInfoByMovie = new Map()
        upcomingShows.forEach(({ movie, showPrice, location, showDateTime }) => {
            const movieId = String(movie)
            if (!upcomingInfoByMovie.has(movieId)) {
                upcomingInfoByMovie.set(movieId, {
                    showPrice,
                    nextShowDateTime: showDateTime,
                    locations: new Map()
                })
            }

            const locationName = typeof location === 'string' ? location.trim() : ''
            if (locationName) {
                upcomingInfoByMovie.get(movieId).locations.set(locationName.toLowerCase(), locationName)
            }
        })

        const shows = movies.map(movie => {
            const upcomingInfo = upcomingInfoByMovie.get(String(movie._id))
            return {
                ...movie,
                ...(upcomingInfo ? { showPrice: upcomingInfo.showPrice } : {}),
                ...(upcomingInfo?.nextShowDateTime
                    ? { nextShowDateTime: upcomingInfo.nextShowDateTime }
                    : {}),
                locations: upcomingInfo ? Array.from(upcomingInfo.locations.values()) : []
            }
        })

        res.json({ success: true, shows })

    } catch (error) {
        console.error(error);
        res.json({ success: false, message: error.message });
    }
}

export const getUpcomingMovies = async (req, res) => {
    try {
        const movies = await Upcoming.find({}).sort({ release_date: 1 })
        const publicMovies = movies.map(movie => {
            const item = movie.toObject()
            return { ...item, _id: item.movieId }
        })
        res.json({ success: true, movies: publicMovies })
    } catch (error) {
        console.error(error)
        res.status(500).json({ success: false, message: error.message })
    }
}

// Api to get a single show from the database
export const getShow = async (req, res) => {
    try {
        const { movieId } = req.params;
        // get all upcoming shows for the movie
        const shows = await Show.find({ movie: movieId, showDateTime: { $gte: new Date() } })
        const movie = await Movie.findById(movieId);
        const dateTime = {};

        shows.forEach((show) => {
            const date = show.showDateTime.toISOString().split("T")[0];
            if (!dateTime[date]) {
                dateTime[date] = []
            }
            dateTime[date].push({ time: show.showDateTime, showId: show._id })
        })
        res.json({ success: true, movie, dateTime })
    } catch (error) {
        console.error(error);
        res.json({ success: false, message: error.message });
    }
}