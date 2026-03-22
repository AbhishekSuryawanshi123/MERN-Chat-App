import mongoose from "mongoose";

//mongoDB message schema and message model
const messageSchema = new mongoose.Schema({
    senderId: {type: mongoose.Schema.Types.ObjectId, ref: "userModel", required: true},
    receiverId: {type: mongoose.Schema.Types.ObjectId, ref: "userModel", required: true},
    text: {type: String,},
    image: {type: String,},
    seen: {type: Boolean, default: false},
}, {timestamps: true});

const messageModel = mongoose.model("messageModel", messageSchema);

export default messageModel;