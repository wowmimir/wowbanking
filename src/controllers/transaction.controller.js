import ledgerModel from "../models/ledger.model.js";
import transactionModel from '../models/transaction.model.js'
import accountModel from "../models/account.model.js";
import mongoose from "mongoose";

async function createTransaction(req, res) {

    const {
        fromAccount,
        toAccount,
        amount,
        idempotencyKey
    } = req.body

    /**
     * 1. Validate request
     */
    if (!fromAccount || !toAccount || !amount || !idempotencyKey) {
        return res.status(400).json({
            error: 'Missing required fields'
        })
    }

    try {

        const fromUser = await accountModel.findById(fromAccount)
        const toUser = await accountModel.findById(toAccount)

        if (!fromUser || !toUser) {
            return res.status(404).json({
                error: 'Account not found'
            })
        }

        /**
         * 2. Validate idempotency key
         */
        const existingTransaction =
            await transactionModel.findOne({
                idempotencyKey
            })

        if (existingTransaction) {

            if (existingTransaction.status === "COMPLETED") {
                return res.status(200).json({
                    message: 'Transaction already completed',
                    transaction: existingTransaction
                })
            }

            if (existingTransaction.status === "PENDING") {
                return res.status(200).json({
                    message: 'Transaction is pending',
                    transaction: existingTransaction
                })
            }

            if (existingTransaction.status === "FAILED") {
                return res.status(400).json({
                    message: 'Transaction failed'
                })
            }

            if (existingTransaction.status === "REVERSED") {
                return res.status(400).json({
                    message: 'Transaction reversed'
                })
            }
        }

        /**
         * 3. Check account status
         */
        if (
            fromUser.status !== "ACTIVE" ||
            toUser.status !== "ACTIVE"
        ) {
            return res.status(400).json({
                error: 'Both accounts must be active'
            })
        }

        /**
         * 4. Derive sender balance from ledger
         */
        const balance = await fromUser.getBalance()

        if (balance < amount) {
            return res.status(400).json({
                error: 'Insufficient balance'
            })
        }

        let transaction

        try {

            /**
             * 5. Create transaction (PENDING)
             */
            const session = await mongoose.startSession()

            session.startTransaction()

            transaction = (await transactionModel.create([{
                fromAccount,
                toAccount,
                amount,
                idempotencyKey,
                status: "PENDING"
            }], { session }))[0]

            /**
             * 6. Create DEBIT ledger entry
             */
            await ledgerModel.create([{
                account: fromAccount,
                type: "DEBIT",
                transaction: transaction._id,
                amount
            }], { session })

            // /**
            //  * Simulate delay
            //  */
            // await (() => {
            //     return new Promise((resolve) =>
            //         setTimeout(resolve, 15 * 1000)
            //     );
            // })()

            /**
             * 7. Create CREDIT ledger entry
             */
            await ledgerModel.create([{
                account: toAccount,
                type: "CREDIT",
                transaction: transaction._id,
                amount
            }], { session })

            /**
             * 8. Mark transaction COMPLETED
             */
            await transactionModel.findOneAndUpdate(
                { _id: transaction._id },
                { status: "COMPLETED" },
                { session }
            )

            /**
             * 9. Commit MongoDB session
             */
            await session.commitTransaction()

            session.endSession()

        } catch (error) {

            return res.status(400).json({
                message: "Transaction is Pending due to some issue, please retry after sometime",
            })

        }

        return res.status(201).json({
            message: 'Transaction completed successfully',
            transaction
        })

    } catch (error) {

        return res.status(500).json({
            error: error.message
        })
    }
}

async function createInitialFunds(req,res) {

    const {toAccount, amount, idempotencyKey} = req.body;

    if(!toAccount || !amount || !idempotencyKey){
       return res.status(400).json({
        error: 'Missing required fields'
       });
    }

    const toUser = await accountModel.findOne({
        _id : toAccount
    });

    if(!toUser) {
        return res.status(404).json({
            error: 'User not found'
        });
    }
    
    const fromUser = await accountModel.findOne({
        user : req.user._id
    })

    if(!fromUser){
        return res.status(404).json({
            error: 'System user account not found'
        });
    }

    const session = await mongoose.startSession()

    session.startTransaction()

    const transaction = new transactionModel({
        fromAccount : fromUser._id,
        toAccount,
        amount,
        idempotencyKey,
        status : "PENDING"
    })

    await ledgerModel.create([{
        account : fromUser._id,
        type: "DEBIT",
        transaction : transaction._id,
        amount
    }], { session })

    await ledgerModel.create([{
        account : toAccount,
        type: "CREDIT",
        transaction : transaction._id,
        amount
    }], { session })

    transaction.status = 'COMPLETED'

    await transaction.save({session})

    await session.commitTransaction()

    session.endSession()

    return res.status(201).json({
        message: 'Initial funds loaded successfully',
        transaction
    }); 

}

export {
    createTransaction,
    createInitialFunds
}