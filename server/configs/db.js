import mongoose from "mongoose";
import dns from "node:dns";

const connectDB = async () => {
    mongoose.connection.on('connected', () => console.log('Database connected'));

    const uri = `${process.env.MONGODB_URI}/razzshow`;

    try {
        await mongoose.connect(uri);
    } catch (error) {
        if (!error.message.includes('querySrv') || !error.message.includes('ECONNREFUSED')) {
            throw error;
        }

        dns.setServers(['1.1.1.1']);
        await mongoose.connect(uri);
    }
}

export default connectDB;