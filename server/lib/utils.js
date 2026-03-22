import jwt from "jsonwebtoken";

//token generation code
export const generateToken = (userId) => {
    const token = jwt.sign({userId}, process.env.JWT_SECRET);
    return token;
}