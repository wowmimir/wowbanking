import mongoose from "mongoose";
import userModel from "../models/user.model.js"
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken"
import emailService from "../services/email.service.js";
import tokenBlackListModel from "../models/blacklist.model.js";

const registerUser = async(req,res)=>{
    const {name,password,email} = req.body
    const userExists = await userModel.findOne({email})
    if(userExists){
        return res.status(422).json({
            success: false,
            message: "user already exists"
        })
    }
    
    
    const user = await userModel.create({
        name,
        password,
        email
    })

    const token = jwt.sign({userId : user._id},process.env.JWT_SECRET,{expiresIn:"1d"})

    res.cookie("token",token)

    res.status(201).json({
        user: {
            _id : user._id, 
            email : user.email,
            name : user.name
        },
        token
    })

    // await emailService.sendRegistrationEmail(email,name)
}

const loginUser = async(req,res)=>{
    const {email,password} = req.body
    const user = await userModel.findOne({email}).select("+password")
    if(!user){
        return res.status(401).json({
            success : false,
            message: "User does not exist"
        })
    }
    const isPasswordMatched = await bcrypt.compare(password,user.password)
    if(!isPasswordMatched){
        return res.status(401).json({
            success : false,
            message: "Invalid email or password"
        })
    }
    const token = jwt.sign({userId : user._id},process.env.JWT_SECRET,{expiresIn:"1d"})
    res.cookie("token",token)
    res.status(200).json({
        user: {
            _id : user._id, 
            email : user.email,
            name : user.name
        },
        token
    })
}

async function logoutUser(req, res) {
    const token = req.cookies.token || req.headers.authorization?.split(" ")[ 1 ]

    if (!token) {
        return res.status(200).json({
            message: "User logged out successfully"
        })
    }



    await tokenBlackListModel.create({
        token: token
    })

    res.clearCookie("token")

    res.status(200).json({
        message: "User logged out successfully"
    })

}

export {
    registerUser,
    loginUser,
    logoutUser
}
