import accountModel from "../models/account.model.js";


async function createAccount(req,res) {
    const user = req.user
    const account = await accountModel.create({
        user : user._id,
    })
    res.status(201).json({
        success : true,
        account
    })
}

async function getAccounts(req,res) {
    const user = req.user
    const accounts = await accountModel.find({
        user : user._id,
    })
    res.status(200).json({
        success : true,
        accounts
    })
}

async function getAccountBalance(req,res) {
    const {accountId} = req.params
    const account = await accountModel.findOne({
        _id : accountId,
        user : req.user._id
    })
    if(!account) return res.status(404).json({error : "Account not found"})
    const balance = await account.getBalance()
    res.status(200).json({
        success : true,
        balance
    })
}

export {
    createAccount,getAccounts,getAccountBalance
}