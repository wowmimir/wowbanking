import express from 'express'
import {
    authMiddleware,
    systemMiddleware
} from '../middleware/auth.middleware.js'
import {
    createTransaction,
    createInitialFunds
} from '../controllers/transaction.controller.js'

const router = express.Router()

router.post(
    "/system/initial-funds",
    systemMiddleware, createInitialFunds
)

router.post(
    "/", authMiddleware, createTransaction
)

export default router