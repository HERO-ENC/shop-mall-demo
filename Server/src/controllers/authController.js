import jwt from "jsonwebtoken";

import User from "../models/User.js";

const signToken = (user) => {
  return jwt.sign(
    { id: user._id, user_type: user.user_type },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
  );
};

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400);
      throw new Error("Please enter both email and password.");
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() }).select(
      "+password"
    );

    const isMatch = user ? await user.comparePassword(password) : false;

    if (!user || !isMatch) {
      res.status(401);
      throw new Error("Invalid email or password.");
    }

    const token = signToken(user);
    user.password = undefined;

    res.json({
      message: "Login successful",
      token,
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

export const getMe = async (req, res, next) => {
  try {
    res.json({ data: req.user });
  } catch (error) {
    next(error);
  }
};
