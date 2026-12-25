import mongoose from "mongoose"

const upcomingSchema = new mongoose.Schema({
    movieId: { type: String, required: true, unique: true },
    title: { type: String, required: true, trim: true },
    overview: { type: String, default: '' },
    poster_path: { type: String, default: '' },
    backdrop_path: { type: String, default: '' },
    genres: { type: Array, default: [] },
    casts: { type: Array, default: [] },
    release_date: { type: String, default: '' },
    original_language: { type: String, default: '' },
    tagline: { type: String, default: '' },
    vote_average: { type: Number, default: 0 },
    runtime: { type: Number, default: 0 }
}, { timestamps: true })

const Upcoming = mongoose.model('Upcoming', upcomingSchema)

export default Upcoming
