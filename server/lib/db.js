import mongoose from "mongoose";

//mongoDB connection code
export const connectDB = async ()=> {
    try {
        mongoose.connection.on('connected', ()=> console.log("Database connected"));

        await mongoose.connect(`${process.env.MONGODB_URI}/Cluster0`);
    } catch (error) {
        console.log(error);
    }
}