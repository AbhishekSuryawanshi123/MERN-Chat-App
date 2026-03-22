import messageModel from "../models/message.js";
import userModel from "../models/user.js";
import cloudinary from "../lib/cloudinary.js";
import { io, userSocketMap } from "../server.js";

//get all users data without loggedIn
export const getUsersForSidebar = async (req, res) => {
    try {
        const userId = req.user._id;
        const filterUsers = await userModel.find({_id: {$ne: userId}}).select("-password");

        //number of message not seen
        const unseenMessages = {};
        const Promises = filterUsers.map(async (user) => {
            const messages = await messageModel.find({senderId: user._id, receiverId: userId, seen: false});
            if(messages.length > 0){
                unseenMessages[user._id] = messages.length;
            }
        });
        await Promise.all(Promises);
        return res.json({success: true, filterUsers, unseenMessages});
    } catch (error) {
        console.log(error.message);
        return res.json({success: false, message: error.message});
    }
}

//get all messages for selected users
export const getMessages = async (req, res) => {
    try {
        const { id: selectedUserId } = req.params;
        const myId = req.user._id;

        const messages = await messageModel.find({
            $or: [
                {senderId: myId, receiverId: selectedUserId},
                {senderId: selectedUserId, receiverId: myId}
            ]
        })
        await messageModel.updateMany({senderId: selectedUserId, receiverId: myId}, {seen: true});
        return res.json({success: true, messages});

    } catch (error) {
        console.log(error.message);
        return res.json({success: false, message: error.message});
    }
}

//making messages as seen on clicking on messages
export const markMessageAsSeen = async (req, res) => {
    try {
        const {id} = req.params;
        await messageModel.findByIdAndUpdate(id, {seen: true});
        return res.json({success: true});

    } catch (error) {
        console.log(error.message);
        return res.json({success: false, message: error.message});
    }
}

//send messages to selected user
export const sendMessage = async (req, res) => {
    try {
        const { text, image } = req.body;

        const receiverId = req.params.id;
        const senderId = req.user._id;

        let imageUrl;
        if(image){
            const uploadResponse = await cloudinary.uploader.upload(image);
            imageUrl = uploadResponse.secure_url;
        }

        const newMessages = await messageModel.create({
            senderId,
            receiverId,
            text,
            image: imageUrl
        })

        //emit newMessage to selected user socket
        const receiverSocketId = userSocketMap[receiverId];
        if(receiverSocketId){
            io.to(receiverSocketId).emit("newMessages", [newMessages]);
        }

        return res.json({success: true, newMessages});

    } catch (error) {
        console.log(error.message);
        return res.json({success: false, message: error.message});
    }
}