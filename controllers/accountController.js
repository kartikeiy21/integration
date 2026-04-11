const Account = require("../models/Account");

const getMyAccount = async (req, res, next) => {
  try {
    const account = await Account.findOne({ user: req.user.id }).populate("user", "name email");

    if (!account) {
      return res.status(404).json({ message: "Account not found." });
    }

    res.status(200).json(account);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getMyAccount
};