import mongoose from "mongoose";

const transactionSchema = new mongoose.Schema({
    fromAccount : {
        type : mongoose.Schema.Types.ObjectId,
        ref : 'account',
        required : [true, "Transaction must be associated with a account"],
        index : true
    },
    toAccount : {
        type : mongoose.Schema.Types.ObjectId,
        ref : 'account',
        required : [true, "Transaction must be associated with a account"],
        index : true
    },
    status : {
        type : String,
        default : "PENDING",
        enum : {
            values : ["PENDING",'COMPLETED','FAILED','REVERSED'],
            message : "{VALUE} is not a valid transaction status"
        }
    },
    amount : {
        type : Number,
        required : [true, "Transaction amount is required"],
        min : [0.01, "Transaction amount must be at least 0.01"]
    },
    idempotencyKey:{
        type : String,
        required : [true, "Idempotency key is required for transaction"],
        unique : true,
        index : true
    }
},{
    timestamps : true
})

const transactionModel = mongoose.model('transaction', transactionSchema)

export default transactionModel