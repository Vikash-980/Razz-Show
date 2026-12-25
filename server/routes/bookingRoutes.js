import express from 'express';
import { createBooking, getOccupiedSeats, handlePaymentReturn } from '../controllers/bookingController.js';

const bookingRouter = express.Router();

bookingRouter.post('/create', createBooking);
bookingRouter.post('/payment-return', handlePaymentReturn);
bookingRouter.get('/seats/:showId', getOccupiedSeats);

export default bookingRouter;