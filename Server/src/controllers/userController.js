import User from "../models/User.js";

export const getUsers = async (req, res, next) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });
    res.json({ count: users.length, data: users });
  } catch (error) {
    next(error);
  }
};

export const getUserById = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      res.status(404);
      throw new Error("User not found");
    }
    res.json({ data: user });
  } catch (error) {
    next(error);
  }
};

export const createUser = async (req, res, next) => {
  try {
    const { adminSecret, name, email, password, address, user_type } = req.body;

    let resolvedType = "customer";
    if (user_type === "admin") {
      if (adminSecret && adminSecret === process.env.ADMIN_SIGNUP_SECRET) {
        resolvedType = "admin";
      } else {
        res.status(403);
        throw new Error("Invalid admin signup code.");
      }
    } else if (user_type && user_type !== "customer") {
      res.status(400);
      throw new Error("Invalid user type.");
    }

    const user = await User.create({
      name,
      email,
      password,
      address,
      user_type: resolvedType,
    });
    res.status(201).json({ data: user });
  } catch (error) {
    if (error.code === 11000) {
      res.status(409);
      return next(new Error("Email already exists."));
    }
    next(error);
  }
};

export const updateUser = async (req, res, next) => {
  try {
    const { password, adminSecret, user_type, ...updates } = req.body;
    delete updates.email;

    if (user_type !== undefined) {
      res.status(400);
      throw new Error("Use PATCH /api/users/:id/role to change user_type.");
    }

    const user = await User.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });
    if (!user) {
      res.status(404);
      throw new Error("User not found");
    }
    res.json({ data: user });
  } catch (error) {
    if (error.code === 11000) {
      res.status(409);
      return next(new Error("Email already exists."));
    }
    next(error);
  }
};

export const updateUserRole = async (req, res, next) => {
  try {
    const { user_type } = req.body;

    if (!["customer", "admin"].includes(user_type)) {
      res.status(400);
      throw new Error("user_type must be either customer or admin.");
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { user_type },
      { new: true, runValidators: true }
    );

    if (!user) {
      res.status(404);
      throw new Error("User not found");
    }

    res.json({ message: "User role updated successfully.", data: user });
  } catch (error) {
    next(error);
  }
};

export const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) {
      res.status(404);
      throw new Error("User not found");
    }
    res.json({ message: "User deleted", data: user });
  } catch (error) {
    next(error);
  }
};
