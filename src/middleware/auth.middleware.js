import userModel from '../models/user.model.js'
import jwt from 'jsonwebtoken'
import tokenBlackListModel from '../models/blackList.model.js'

export async function authMiddleware(req,res,next) {

    const token =
        req.cookies.token ||
        req.headers.authorization?.split(" ")[1]

    if(!token){
        return res.status(401).json({
            success : false,
            message : "Unauthorized"
        })
    }

    const isBlacklisted = await tokenBlackListModel.findOne({
        token
    })

    if(isBlacklisted){
        return res.status(401).json({
            success : false,
            message : "Unauthorized"
        })
    }

    try{

        const decodedToken = jwt.verify(
            token,
            process.env.JWT_SECRET
        )

        const user = await userModel.findById(
            decodedToken.userId
        )

        if(!user){
            return res.status(401).json({
                success : false,
                message : "Unauthorized"
            })
        }

        req.user = user

        return next()

    } catch(error){

        return res.status(401).json({
            success : false,
            message : "Unauthorized"
        })
    }
}

export async function systemMiddleware(req,res,next) {

    const token =
        req.cookies.token ||
        req.headers.authorization?.split(" ")[1]

    if(!token){
        return res.status(401).json({
            success : false,
            message : "Unauthorized"
        })
    }

    const isBlacklisted = await tokenBlackListModel.findOne({
        token
    })

    if(isBlacklisted){
        return res.status(401).json({
            success : false,
            message : "Unauthorized"
        })
    }

    try{

        const decodedToken = jwt.verify(
            token,
            process.env.JWT_SECRET
        )

        const user = await userModel
            .findById(decodedToken.userId)
            .select("+systemUser")

        if(!user){
            return res.status(401).json({
                success : false,
                message : "Unauthorized"
            })
        }

        if(!user.systemUser){
            return res.status(403).json({
                success : false,
                message : "Forbidden"
            })
        }

        req.user = user

        return next()

    } catch(error){

        return res.status(401).json({
            success : false,
            message : "Unauthorized"
        })
    }
}