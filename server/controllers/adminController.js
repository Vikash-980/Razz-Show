import Booking from "../models/Booking.js"
import Show from "../models/Show.js";
import User from "../models/User.js";
import Upcoming from "../models/Upcoming.js";
import axios from "axios";
import Movie from "../models/Movie.js";


// Api to check if user is admin
export const isAdmin = async (req, res) => {
    res.json({success: true, isAdmin: true})
}

// API to get dashboard data
export const getDashboardData = async (req, res) => {
    try {
        const bookings = await Booking.find({isPaid: true});
        const activeShows = await Show.find({showDateTime: {$gte: new Date()}}).populate('movie');

        const totalUser = await User.countDocuments();

        const dashboardData = {
            totalBookings: bookings.length,
            totalRevenue: bookings.reduce((acc, bookings)=> acc + bookings.amount, 0),
            activeShows,
            totalUser
        }

        res.json({success: true, dashboardData})

    } catch (error) {
        console.error(error);
        res.json({success: false, message: error.message})
    }
}

// API to get all shows
export const getAllShows = async (req, res) => {
    try {
        // Brackets hata kar direct chain kijiye
        const shows = await Show.find({ showDateTime: { $gte: new Date() } })
            .populate('movie')
            .sort({ showDateTime: 1 }); // Ab ye Mongoose ka sort chalega

        res.json({ success: true, shows });
    } catch (error) {
        console.error(error);
        res.json({ success: false, message: error.message });
    }
}

export const updateShowLocation = async (req, res) => {
    try {
        const location = typeof req.body.location === 'string' ? req.body.location.trim() : ''
        if (!location) {
            return res.status(400).json({ success: false, message: 'Please enter a location for the show.' })
        }
        if (location.length > 100) {
            return res.status(400).json({ success: false, message: 'Show location must be 100 characters or fewer.' })
        }

        const show = await Show.findByIdAndUpdate(
            req.params.showId,
            { location },
            { new: true, runValidators: true }
        )
        if (!show) {
            return res.status(404).json({ success: false, message: 'Show not found.' })
        }

        res.json({ success: true, message: 'Show location updated.', location: show.location })
    } catch (error) {
        console.error(error)
        res.status(500).json({ success: false, message: error.message })
    }
}

// Api to get all bookings
export const getAllBookings = async (req, res) => {
    try {
        const bookings = await Booking.find({}).populate('user').populate({
            path: "show",
            populate: {path: "movie"}
        }).sort({createdAt: -1})
        res.json({success: true, bookings})
    } catch (error) {
        console.error(error);
        res.json({success: false, message: error.message})
    }
}

    export const getAllUpcoming = async (req, res) => {
        try {
            const movies = await Upcoming.find({}).sort({ release_date: 1 })
            res.json({ success: true, movies })
        } catch (error) {
            console.error(error)
            res.status(500).json({ success: false, message: error.message })
        }
    }

    export const addUpcoming = async (req, res) => {
        try {
            const movieId = String(req.body.movieId || '')
            if (!movieId) {
                return res.status(400).json({ success: false, message: 'Please select a movie.' })
            }

            const existing = await Upcoming.findOne({ movieId })
            if (existing) {
                return res.status(409).json({ success: false, message: 'This movie is already in Upcoming.' })
            }

            const existingMovie = await Movie.findById(movieId).lean()
            let details
            let credits = []

            if (existingMovie) {
                details = existingMovie
                credits = existingMovie.casts || []
            } else {
                try {
                    const [detailsResponse, creditsResponse] = await Promise.all([
                        axios.get(`https://api.themoviedb.org/3/movie/${movieId}`, {
                            headers: { Authorization: `Bearer ${process.env.TMDB_API_KEY}` }
                        }),
                        axios.get(`https://api.themoviedb.org/3/movie/${movieId}/credits`, {
                            headers: { Authorization: `Bearer ${process.env.TMDB_API_KEY}` }
                        })
                    ])
                    details = detailsResponse.data
                    credits = (creditsResponse.data?.cast || []).slice(0, 12).map(actor => ({
                        name: actor.name,
                        profile_path: actor.profile_path || null
                    }))
                } catch (networkError) {
                    console.error('TMDB upcoming add fallback failed:', networkError)
                    return res.status(502).json({
                        success: false,
                        message: 'Unable to load this movie. Please try again.'
                    })
                }
            }
            const movie = await Upcoming.create({
                movieId,
                title: details.title,
                overview: details.overview || '',
                poster_path: details.poster_path || '',
                backdrop_path: details.backdrop_path || '',
                genres: details.genres || [],
                casts: credits,
                release_date: details.release_date || '',
                original_language: details.original_language || '',
                tagline: details.tagline || '',
                vote_average: details.vote_average || 0,
                runtime: details.runtime || 0
            })

            await Movie.findByIdAndUpdate(
                movieId,
                {
                    title: details.title,
                    overview: details.overview || '',
                    poster_path: details.poster_path || '',
                    backdrop_path: details.backdrop_path || '',
                    genres: details.genres || [],
                    casts: credits,
                    release_date: details.release_date || '',
                    original_language: details.original_language || '',
                    tagline: details.tagline || '',
                    vote_average: details.vote_average || 0,
                    runtime: details.runtime || 0
                },
                { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true }
            )

            res.json({ success: true, message: 'Upcoming movie added.', movie })
        } catch (error) {
            console.error(error)
            res.status(500).json({ success: false, message: error.response?.data?.status_message || error.message })
        }
    }

    export const updateUpcoming = async (req, res) => {
        try {
            const allowedFields = [
                'title', 'overview', 'poster_path', 'backdrop_path', 'release_date',
                'original_language', 'tagline', 'vote_average', 'runtime', 'genres', 'casts'
            ]
            const updates = {}

            allowedFields.forEach((field) => {
                if (req.body[field] !== undefined) updates[field] = req.body[field]
            })

            if (typeof updates.title === 'string') updates.title = updates.title.trim()
            if (!updates.title && updates.title !== undefined) {
                return res.status(400).json({ success: false, message: 'Movie title is required.' })
            }
            if (updates.vote_average !== undefined) updates.vote_average = Number(updates.vote_average)
            if (updates.runtime !== undefined) updates.runtime = Number(updates.runtime)

            const movie = await Upcoming.findByIdAndUpdate(
                req.params.id,
                updates,
                { new: true, runValidators: true }
            )
            if (!movie) {
                return res.status(404).json({ success: false, message: 'Upcoming movie not found.' })
            }

            await Movie.findByIdAndUpdate(movie.movieId, updates, {
                new: true,
                runValidators: true
            })

            res.json({ success: true, message: 'Upcoming movie updated.', movie })
        } catch (error) {
            console.error(error)
            res.status(500).json({ success: false, message: error.message })
        }
    }

    export const deleteUpcoming = async (req, res) => {
        try {
            const movie = await Upcoming.findByIdAndDelete(req.params.id)
            if (!movie) {
                return res.status(404).json({ success: false, message: 'Upcoming movie not found.' })
            }
            res.json({ success: true, message: 'Upcoming movie deleted.' })
        } catch (error) {
            console.error(error)
            res.status(500).json({ success: false, message: error.message })
        }
    }