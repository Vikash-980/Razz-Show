import Booking from "../models/Booking.js";
import Show from "../models/Show.js"
import stripe from 'stripe'


// function to check availability of selected seats for a movie
const checkSeatsAvailability = async (showId, selectedSeats) => {
    try {
        const showData = await Show.findById(showId)
        if(!showData)  return false;

        const occupiedSeats = showData.occupiedSeats;
        const isAnySeatTaken = selectedSeats.some(seat => occupiedSeats[seat]);

        return !isAnySeatTaken;
    } catch (error) {
        console.log(error.message);
        return false;
    }
}

export const createBooking = async (req, res) => {
    try {
        const {userId} = req.auth();
        const {showId, selectedSeats} = req.body;
        const {origin} = req.headers;
        
        // Check if the seat is available for the selected show
        const isAvailable = await checkSeatsAvailability(showId, selectedSeats)

        if(!isAvailable){
            return res.json({success: false, message: "Selected Seats are not available."})
        }

        // Get the show details
        const showData = await Show.findById(showId).populate('movie');

        // Create a new booking
        const booking = await Booking.create({
            user: userId,
            show: showId,
            amount: showData.showPrice * selectedSeats.length,
            bookedSeats: selectedSeats
        })

        selectedSeats.map((seat)=>{
            showData.occupiedSeats[seat] = userId;
        })

        showData.markModified('occupiedSeats');

        await showData.save();

        // Stripe Getway initialize

        const stripeInstance = new stripe(process.env.STRIPE_SECRET_KEY)

        // creating line items to for stripe
        const line_items = [{
            price_data: {
                currency: 'inr',
                product_data:{
                    name: showData.movie.title
                },
                unit_amount: Math.floor(booking.amount) * 100
            },
            quantity: 1
        }]

        const session = await stripeInstance.checkout.sessions.create({
            success_url: `${origin}/my-bookings?payment=success&booking_id=${booking._id}&session_id={CHECKOUT_SESSION_ID}`,
            cancel_url: `${origin}/my-bookings?payment=cancelled&booking_id=${booking._id}`,
            line_items: line_items,
            mode: 'payment',
            metadata: {
                bookingId: booking._id.toString()
            },
            expires_at: Math.floor(Date.now() / 1000) + 30 * 60,   // expires in 30 minutes
        })

        booking.paymentLink = session.url
        booking.stripeSessionId = session.id
        await booking.save()

        res.json({success: true, url: session.url})

    } catch (error) {
        console.log(error.message);
        res.json({success: false, message: error.message})
    }
}

export const handlePaymentReturn = async (req, res) => {
    try {
        const { userId } = req.auth();
        const { bookingId, sessionId, paymentStatus } = req.body;

        if (!['success', 'cancelled'].includes(paymentStatus)) {
            return res.status(400).json({ success: false, message: 'Invalid payment return status.' });
        }

        const bookings = bookingId
            ? await Booking.find({ _id: bookingId, user: userId })
            : await Booking.find({ user: userId, isPaid: false, paymentLink: { $exists: true } })
                .sort({ createdAt: -1 })
                .limit(10);

        if (!bookings.length) {
            return res.json({ success: true, isPaid: true });
        }

        const stripeInstance = new stripe(process.env.STRIPE_SECRET_KEY);
        let unpaidBooking;

        for (const booking of bookings) {
            const storedSessionId = booking.stripeSessionId
                || booking.paymentLink?.match(/cs_(?:test|live)_[A-Za-z0-9]+/)?.[0];
            const checkoutSessionId = sessionId || storedSessionId;

            if (!checkoutSessionId || (storedSessionId && checkoutSessionId !== storedSessionId)) {
                continue;
            }

            const session = await stripeInstance.checkout.sessions.retrieve(checkoutSessionId);
            if (session.metadata?.bookingId !== booking._id.toString()) {
                continue;
            }

            if (session.payment_status === 'paid') {
                booking.isPaid = true;
                booking.paymentReturnedAt = undefined;
                await booking.save();
                return res.json({ success: true, isPaid: true });
            }

            unpaidBooking = unpaidBooking || booking;
        }

        if (unpaidBooking) {
            unpaidBooking.paymentReturnedAt = new Date();
            await unpaidBooking.save();
            return res.json({ success: true, isPaid: false });
        }

        return res.status(404).json({ success: false, message: 'Unable to verify this payment session.' });
    } catch (error) {
        console.error('Payment return verification failed:', error);
        return res.status(500).json({ success: false, message: 'Unable to verify payment. Please try again.' });
    }
};

export const getOccupiedSeats = async (req, res) => {
    try {
        const {showId} = req.params;
        const showData = await Show.findById(showId)
        const occupiedSeats = Object.keys(showData.occupiedSeats)
        res.json({success: true, occupiedSeats})
    } catch (error) {
        console.log(error.message);
        res.json({success: false, message: error.message})
    }
};