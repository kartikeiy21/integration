const mongoose = require("mongoose");
const Account = require("../models/Account");
const Transaction = require("../models/Transaction");

const transferMoney = async (req, res, next) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { toAccountNumber, amount } = req.body;

    if (!toAccountNumber || !amount || amount <= 0) {
      await session.abortTransaction();
      session.endSession();
      return res.status(400).json({ message: "Valid recipient account number and amount are required." });
    }

    const senderAccount = await Account.findOne({ user: req.user.id }).session(session);
    if (!senderAccount) {
      await session.abortTransaction();
      session.endSession();
      return res.status(404).json({ message: "Sender account not found." });
    }

    const receiverAccount = await Account.findOne({ accountNumber: toAccountNumber }).session(session);
    if (!receiverAccount) {
      await session.abortTransaction();
      session.endSession();
      return res.status(404).json({ message: "Receiver account not found." });
    }

    if (senderAccount.accountNumber === receiverAccount.accountNumber) {
      await session.abortTransaction();
      session.endSession();
      return res.status(400).json({ message: "Cannot transfer to same account." });
    }

    if (senderAccount.balance < amount) {
      await Transaction.create(
        [
          {
            fromAccount: senderAccount._id,
            toAccount: receiverAccount._id,
            amount,
            status: "FAILED",
            message: "Insufficient balance"
          }
        ],
        { session }
      );

      await session.abortTransaction();
      session.endSession();

      return res.status(400).json({ message: "Insufficient balance. Transaction rolled back." });
    }

    senderAccount.balance -= amount;
    receiverAccount.balance += amount;

    await senderAccount.save({ session });
    await receiverAccount.save({ session });

    await Transaction.create(
      [
        {
          fromAccount: senderAccount._id,
          toAccount: receiverAccount._id,
          amount,
          status: "SUCCESS",
          message: "Transaction completed successfully"
        }
      ],
      { session }
    );

    await session.commitTransaction();
    session.endSession();

    res.status(200).json({
      message: "Transfer successful",
      senderBalance: senderAccount.balance
    });
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    next(error);
  }
};

const getTransactions = async (req, res, next) => {
  try {
    const myAccount = await Account.findOne({ user: req.user.id });

    if (!myAccount) {
      return res.status(404).json({ message: "Account not found." });
    }

    const transactions = await Transaction.find({
      $or: [{ fromAccount: myAccount._id }, { toAccount: myAccount._id }]
    })
      .populate("fromAccount", "accountNumber")
      .populate("toAccount", "accountNumber")
      .sort({ createdAt: -1 });

    res.status(200).json(transactions);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  transferMoney,
  getTransactions
};