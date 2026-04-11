const mongoose = require("mongoose");

const transactionSchema = new mongoose.Schema(
  {
    fromAccount: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Account"
    },
    toAccount: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Account"
    },
    amount: {
      type: Number,
      required: true
    },
    status: {
      type: String,
      enum: ["SUCCESS", "FAILED"],
      default: "SUCCESS"
    },
    message: {
      type: String
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Transaction", transactionSchema);