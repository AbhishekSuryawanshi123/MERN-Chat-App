import cloudinary from "../lib/cloudinary.js";
import { generateToken } from "../lib/utils.js";
import userModel from "../models/user.js";
import bcrypt from "bcryptjs";

//Account creation fuctionality
export const signup = async (req, res)=> {

    const {email, fullName, password, bio} = req.body;

    try {
        if(!email || !fullName || !password || !bio){
            return res.json({success: false, message: "Missing details"});
        }

        const user = await userModel.findOne({email});

        if(user){
            return res.json({success: false, message: "Account already exists"});
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const newUser = await userModel.create({
            email, fullName, password: hashedPassword, bio
        });

        const token = generateToken(newUser._id);

        return res.json({success: true, userData: newUser, token, message: "Account created successfully"});

    } catch (error) {
        console.log(error.message);
        return res.json({success: false, message: error.message});        
    }
}

//login API
export const login = async (req, res)=> {
    try {

        if(!req.body){
            return res.json({success: false, message: "Body missing"});
        }

        const {email, password} = req.body;

        const userData = await userModel.findOne({email});

        if(!userData){
            return res.json({success: false, message: "User not found"})
        }

        const isPasswordCorrect = await bcrypt.compare(password, userData.password);

        if(!isPasswordCorrect){
            return res.json({success: false, message: "Invalid credentials"});
        }

        const token = generateToken(userData._id);

        return res.json({success: true, userData, token, message: "Logging successfull"});

    } catch (error) {
        console.log(error.message);
        return res.json({success: false, message: error.message});
    }
}

//To check user is authenticated
export const checkAuth = (req, res) => {
    return res.json({success: true, user: req.user});
}

//profile update API
export const updateProfile = async (req, res) => {
    try {
        const {profilePic, fullName, bio} = req.body;

        const userId = req.user._id;

        let updatedUser;

        if(!profilePic){
            updatedUser = await userModel.findOneAndUpdate(userId, {fullName, bio}, {new: true});
        }else{
            const upload = await cloudinary.uploader.upload(profilePic);

            updatedUser = await userModel.findOneAndUpdate(userId, {profilePic: upload.secure_url, fullName, bio}, {new: true});
        }

        return res.json({success: true, user: updatedUser});

    } catch (error) {
        console.log(error.message);
        return res.json({success: false, message: error.message});
    }
}