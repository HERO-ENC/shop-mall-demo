import "dotenv/config";

import mongoose from "mongoose";

import { connectDB } from "../config/db.js";
import User from "../models/User.js";

const args = process.argv.slice(2);
const emailFlag = args.indexOf("--email");
const email = emailFlag >= 0 ? args[emailFlag + 1] : null;
const name = args.find((arg) => arg !== "--email" && arg !== email);

if (!email && !name) {
  console.error("Usage:");
  console.error("  node src/utils/promoteAdmin.js <name>");
  console.error("  node src/utils/promoteAdmin.js --email <email>");
  process.exit(1);
}

const promote = async () => {
  try {
    await connectDB();
    const filter = email ? { email: email.toLowerCase().trim() } : { name };
    const user = await User.findOneAndUpdate(
      filter,
      { user_type: "admin" },
      { new: true, runValidators: true }
    );

    if (!user) {
      console.error(
        email
          ? `No user found with email "${email}".`
          : `No user found with name "${name}".`
      );
      process.exit(1);
    }

    console.log(`Promoted "${user.name}" (${user.email}) to admin.`);
  } catch (error) {
    console.error("Promotion failed:", error.message);
    process.exit(1);
  } finally {
    await mongoose.connection.close();
    process.exit(0);
  }
};

promote();
