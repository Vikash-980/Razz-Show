import { clerkClient } from "@clerk/express";

export const protectAdmin = async (req, res, next) => {
    try {
        const {userId} = req.auth();
        const user = await clerkClient.users.getUser(userId)

        if(user.privateMetadata.role !== 'admin'){
            return res.json({success: false, message: "Not Authorized"})
        }
        next();
    } catch (error) {
        return res.json({success: false, message: "Not Authorized"});
    }
}



// import User from "../models/User.js";

// export const protectAdmin = async (req, res, next) => {
//     try {
//         // Clerk req.auth handle karein
//         const auth = typeof req.auth === 'function' ? req.auth() : req.auth;
//         const userId = auth?.userId;
        
//         if (!userId) {
//             return res.status(401).json({ 
//                 success: false, 
//                 message: "Unauthorized: Token missing" 
//             });
//         }

//         // Aapke DB me _id hi Clerk ID hai ("user_39L..."), isliye findById/findOne se matching:
//         const user = await User.findOne({
//             $or: [
//                 { _id: userId },
//                 { clerkId: userId }
//             ]
//         });

//         if (!user) {
//             return res.status(401).json({ 
//                 success: false, 
//                 message: "User not found in database" 
//             });
//         }

//         // Check if user is Admin
//         if (user.role === 'admin') {
//             req.user = user;
//             next(); // Access Granted!
//         } else {
//             return res.status(403).json({ 
//                 success: false, 
//                 message: "Forbidden: You are not authorized as admin" 
//             });
//         }
//     } catch (error) {
//         console.error("Admin Auth Error:", error.message);
//         return res.status(500).json({ 
//             success: false, 
//             message: "Server Error: " + error.message 
//         });
//     }
// };


