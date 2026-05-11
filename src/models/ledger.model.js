import mongoose from "mongoose";


const ledgerSchema = new mongoose.Schema({
    account: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'account',
        required: [true, "Ledger must be associated with an account"],
        index: true,
        immutable: true
    },
    amount: {
        type: Number,
        required: [true, "Ledger amount is required"],
        min: [0.01, "Amount must be at least 0.01"],
        immutable: true
    },
    transaction: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'transaction',
        required: [true, "Ledger must be associated with a transaction"],
        index: true,
        immutable: true
    },
    type: {
        type: String,
        enum: {
            values: ['DEBIT', 'CREDIT'],
            message: "Type can only be Debit or Credit"
        },
        required: [true, "Ledger type is required"],
        immutable: true
    }
})

function preventLedgerModificiation() {
    throw new Error("Ledger entries are immutable")
}

ledgerSchema.pre('updateOne', preventLedgerModificiation)
ledgerSchema.pre('deleteOne', preventLedgerModificiation)
ledgerSchema.pre('remove', preventLedgerModificiation)
ledgerSchema.pre('deleteMany', preventLedgerModificiation)
ledgerSchema.pre('findOneAndDelete', preventLedgerModificiation)
ledgerSchema.pre('findOneAndUpdate', preventLedgerModificiation)
ledgerSchema.pre('updateOne', preventLedgerModificiation)
ledgerSchema.pre('updateMany', preventLedgerModificiation)
ledgerSchema.pre('findOneAndUpdate', preventLedgerModificiation)




const ledgerModel = mongoose.model('ledger', ledgerSchema)

export default ledgerModel