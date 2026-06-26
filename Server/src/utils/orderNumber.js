import Order from "../models/Order.js";

export const generateOrderNumber = async () => {
  const now = new Date();
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const datePart = now.toISOString().slice(0, 10).replace(/-/g, "");
  const count = await Order.countDocuments({ createdAt: { $gte: startOfDay } });
  return `ORD-${datePart}-${String(count + 1).padStart(4, "0")}`;
};
