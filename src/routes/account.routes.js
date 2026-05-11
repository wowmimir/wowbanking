import express from 'express'
import {authMiddleware} from '../middleware/auth.middleware.js'
import {createAccount,getAccounts,getAccountBalance} from '../controllers/account.controller.js'

const router = express.Router()

router.post("/",authMiddleware,createAccount)
router.get("/",authMiddleware,getAccounts)
router.get("/balance/:accountId",authMiddleware,getAccountBalance)




export default router