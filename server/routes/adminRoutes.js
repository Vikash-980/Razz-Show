import express from "express";
import { protectAdmin } from "../middleware/auth.js";
import { addUpcoming, deleteUpcoming, getAllBookings, getAllShows, getAllUpcoming, getDashboardData, isAdmin, updateShowLocation, updateUpcoming } from "../controllers/adminController.js";


const adminRouter = express.Router();

adminRouter.get('/is-admin', protectAdmin, isAdmin)
adminRouter.get('/dashboard', protectAdmin, getDashboardData)
adminRouter.get('/all-shows', protectAdmin, getAllShows)
adminRouter.patch('/shows/:showId/location', protectAdmin, updateShowLocation)
adminRouter.get('/upcoming', protectAdmin, getAllUpcoming)
adminRouter.post('/upcoming', protectAdmin, addUpcoming)
adminRouter.patch('/upcoming/:id', protectAdmin, updateUpcoming)
adminRouter.delete('/upcoming/:id', protectAdmin, deleteUpcoming)
adminRouter.get('/all-bookings', protectAdmin, getAllBookings)

export default adminRouter;