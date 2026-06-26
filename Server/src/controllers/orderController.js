import Cart from "../models/Cart.js";
import Order, { ORDER_STATUSES, PAYMENT_METHODS } from "../models/Order.js";
import { generateOrderNumber } from "../utils/orderNumber.js";
import {
  calculateCheckoutTotals,
  calculateOrderTotals,
  toPortoneAmount,
} from "../utils/orderPricing.js";
import { isPortoneConfigured, findPortonePaymentByMerchantUid, resolvePortonePayment } from "../services/portoneService.js";

const populateOrder = (query) =>
  query.populate({
    path: "user",
    select: "name email",
  });

const getPopulatedCart = async (userId) => {
  const cart = await Cart.findOne({ user: userId }).populate({
    path: "items.product",
    select: "sku name price category image",
  });
  return cart;
};

const buildOrderItems = (cartItems) => {
  const orderItems = [];

  for (const item of cartItems) {
    const product = item.product;
    if (!product) {
      throw new Error("Cart contains an invalid product.");
    }

    const unitPrice = product.price;
    const lineTotal = Math.round(unitPrice * item.quantity * 100) / 100;

    orderItems.push({
      product: product._id,
      sku: product.sku,
      name: product.name,
      image: product.image || "",
      category: product.category,
      unitPrice,
      quantity: item.quantity,
      lineTotal,
      fit: item.fit || "",
      color: item.color || "",
      neckSize: item.neckSize || "",
      sleeveLength: item.sleeveLength || "",
    });
  }

  return orderItems;
};

const normalizeShippingAddress = (body) => ({
  recipientName: body.recipientName?.trim(),
  phone: body.phone?.trim(),
  postalCode: body.postalCode?.trim(),
  addressLine1: body.addressLine1?.trim(),
  addressLine2: body.addressLine2?.trim() || "",
  city: body.city?.trim() || "",
  country: body.country?.trim() || "US",
});

const validateShippingAddress = (address, res) => {
  const required = ["recipientName", "phone", "postalCode", "addressLine1"];
  const missing = required.filter((field) => !address[field]);
  if (missing.length) {
    res.status(400);
    throw new Error(`Missing shipping fields: ${missing.join(", ")}`);
  }
};

const getCheckoutOptions = (body, { fromQuery = false } = {}) => ({
  discount: Number(body?.discount) || 0,
  shippingMethod: body?.shippingMethod === "express" ? "express" : "standard",
  packageProtection: fromQuery
    ? body?.packageProtection === "true" || body?.packageProtection === true
    : Boolean(body?.packageProtection),
});

const buildCustomerNote = (body, shippingLabel, paymentPlan) =>
  [
    body.customerNote?.trim(),
    body.packageProtection ? "Package protection selected" : "",
    `Shipping: ${shippingLabel}`,
    paymentPlan === "installments" ? "Pay in installments requested" : "",
  ]
    .filter(Boolean)
    .join(" · ");

const finalizePaidOrder = async (order, userId, paymentUpdate) => {
  order.status = "paid";
  order.payment.status = "completed";
  order.payment.provider = paymentUpdate.provider;
  order.payment.transactionId = paymentUpdate.transactionId;
  order.payment.paidAmount = order.total;
  order.payment.paidAt = paymentUpdate.paidAt;
  order.paidAt = paymentUpdate.paidAt;
  await order.save();

  const cart = await Cart.findOne({ user: userId });
  if (cart) {
    cart.items = [];
    await cart.save();
  }

  await populateOrder(order);
  return order;
};

const buildPortonePayload = (order) => ({
  merchantUid: order.orderNumber,
  amount: order.payment.portoneAmount ?? toPortoneAmount(order.total),
  name: `Shop Mall Order ${order.orderNumber}`,
  currency: "KRW",
});

const findReusablePendingPortoneOrder = async (userId, totals) => {
  const pendingOrders = await Order.find({
    user: userId,
    status: "pending",
    "payment.provider": "portone",
  })
    .sort({ createdAt: -1 })
    .limit(5);

  for (const order of pendingOrders) {
    if (Math.abs(order.total - totals.total) > 0.01) continue;

    try {
      const payment = await findPortonePaymentByMerchantUid(order.orderNumber, "paid");
      if (payment) {
        return { order, payment, alreadyPaid: true };
      }
    } catch {
      // Payment not completed on Portone yet — reuse this pending order.
    }

    return { order, payment: null, alreadyPaid: false };
  }

  return null;
};

export const createOrder = async (req, res, next) => {
  try {
    const cart = await getPopulatedCart(req.user._id);

    if (!cart?.items?.length) {
      res.status(400);
      throw new Error("Your cart is empty.");
    }

    const paymentMethod = req.body.paymentMethod || "card";
    if (!PAYMENT_METHODS.includes(paymentMethod)) {
      res.status(400);
      throw new Error("Invalid payment method.");
    }

    const shippingAddress = normalizeShippingAddress(req.body.shippingAddress || req.body);
    validateShippingAddress(shippingAddress, res);

    const orderItems = buildOrderItems(cart.items);
    const checkoutOptions = getCheckoutOptions(req.body);
    const totals = calculateCheckoutTotals(orderItems, checkoutOptions);
    const orderNumber = await generateOrderNumber();
    const portoneAmount = toPortoneAmount(totals.total);
    const usePortone = isPortoneConfigured() && req.body.paymentPlan !== "installments";

    if (usePortone) {
      const reusable = await findReusablePendingPortoneOrder(req.user._id, totals);
      if (reusable) {
        await populateOrder(reusable.order);
        return res.status(200).json({
          message: reusable.alreadyPaid
            ? "Pending order already paid on Portone. Verifying payment."
            : "Resuming pending Portone payment.",
          data: reusable.order,
          portone: {
            ...buildPortonePayload(reusable.order),
            skipPayment: reusable.alreadyPaid,
            imp_uid: reusable.payment?.imp_uid || null,
          },
        });
      }
    }

    const order = await Order.create({
      orderNumber,
      user: req.user._id,
      status: usePortone ? "pending" : "paid",
      items: orderItems,
      shippingAddress,
      payment: {
        method: paymentMethod,
        status: usePortone ? "pending" : "completed",
        provider: usePortone ? "portone" : "manual",
        transactionId: usePortone ? "" : `DEMO-${orderNumber}`,
        paidAmount: usePortone ? undefined : totals.total,
        currency: "USD",
        portoneAmount,
        paidAt: usePortone ? undefined : new Date(),
      },
      subtotal: totals.subtotal,
      shippingFee: totals.shippingFee,
      discount: totals.discount,
      total: totals.total,
      customerNote: buildCustomerNote(
        req.body,
        req.body.shippingLabel || checkoutOptions.shippingMethod,
        req.body.paymentPlan
      ),
      paidAt: usePortone ? undefined : new Date(),
    });

    if (!usePortone) {
      cart.items = [];
      await cart.save();
      await populateOrder(order);
      return res.status(201).json({
        message: "Order placed successfully.",
        data: order,
        portone: null,
      });
    }

    await populateOrder(order);
    res.status(201).json({
      message: "Order prepared. Complete payment with Portone.",
      data: order,
      portone: {
        ...buildPortonePayload(order),
        skipPayment: false,
        imp_uid: null,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const verifyPortonePayment = async (req, res, next) => {
  try {
    if (!isPortoneConfigured()) {
      res.status(503);
      throw new Error("Portone is not configured on the server.");
    }

    const { imp_uid: impUid, merchant_uid: merchantUid } = req.body;

    if (!merchantUid) {
      res.status(400);
      throw new Error("merchant_uid is required.");
    }

    const order = await Order.findOne({
      orderNumber: merchantUid,
      user: req.user._id,
    });

    if (!order) {
      res.status(404);
      throw new Error("Order not found for this payment.");
    }

    if (order.status === "paid") {
      await populateOrder(order);
      return res.json({ message: "Payment already verified.", data: order });
    }

    const payment = await resolvePortonePayment({
      impUid,
      merchantUid,
    });

    if (payment.status !== "paid") {
      res.status(400);
      throw new Error(`Payment not completed. Current status: ${payment.status}`);
    }

    if (payment.merchant_uid !== order.orderNumber) {
      res.status(400);
      throw new Error("Payment merchant UID does not match the order.");
    }

    const expectedAmount = order.payment.portoneAmount ?? toPortoneAmount(order.total);
    if (Number(payment.amount) !== Number(expectedAmount)) {
      res.status(400);
      throw new Error("Paid amount does not match the order total.");
    }

    const paidAt = payment.paid_at ? new Date(payment.paid_at * 1000) : new Date();

    order.payment.portoneAmount = expectedAmount;

    const completedOrder = await finalizePaidOrder(order, req.user._id, {
      provider: "portone",
      transactionId: impUid,
      paidAt,
    });

    res.json({ message: "Payment verified successfully.", data: completedOrder });
  } catch (error) {
    next(error);
  }
};

export const getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .lean();

    res.json({ data: orders });
  } catch (error) {
    next(error);
  }
};

export const getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id).populate({
      path: "user",
      select: "name email",
    });

    if (!order) {
      res.status(404);
      throw new Error("Order not found.");
    }

    const isOwner = String(order.user._id) === String(req.user._id);
    const isAdmin = req.user.user_type === "admin";

    if (!isOwner && !isAdmin) {
      res.status(403);
      throw new Error("Access denied.");
    }

    res.json({ data: order });
  } catch (error) {
    next(error);
  }
};

export const cancelOrder = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      res.status(404);
      throw new Error("Order not found.");
    }

    if (String(order.user) !== String(req.user._id)) {
      res.status(403);
      throw new Error("Access denied.");
    }

    if (!["pending", "paid", "processing"].includes(order.status)) {
      res.status(400);
      throw new Error("This order can no longer be cancelled.");
    }

    order.status = "cancelled";
    order.cancelledAt = new Date();
    order.cancelReason = req.body.cancelReason?.trim() || "Cancelled by customer";
    order.payment.status = "refunded";
    await order.save();

    res.json({ message: "Order cancelled.", data: order });
  } catch (error) {
    next(error);
  }
};

export const getAllOrders = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.status && ORDER_STATUSES.includes(req.query.status)) {
      filter.status = req.query.status;
    }

    const orders = await Order.find(filter)
      .populate({ path: "user", select: "name email" })
      .sort({ createdAt: -1 })
      .lean();

    res.json({ data: orders });
  } catch (error) {
    next(error);
  }
};

export const updateOrderStatus = async (req, res, next) => {
  try {
    const { status } = req.body;

    if (!status || !ORDER_STATUSES.includes(status)) {
      res.status(400);
      throw new Error("Invalid order status.");
    }

    const order = await Order.findById(req.params.id);

    if (!order) {
      res.status(404);
      throw new Error("Order not found.");
    }

    order.status = status;
    const now = new Date();

    if (status === "paid" && !order.paidAt) order.paidAt = now;
    if (status === "shipped") order.shippedAt = now;
    if (status === "delivered") order.deliveredAt = now;
    if (status === "cancelled") {
      order.cancelledAt = now;
      order.cancelReason = req.body.cancelReason?.trim() || "Cancelled by admin";
      order.payment.status = "refunded";
    }
    if (status === "refunded") {
      order.cancelledAt = order.cancelledAt || now;
      order.payment.status = "refunded";
    }

    await order.save();
    await populateOrder(order);

    res.json({ message: "Order status updated.", data: order });
  } catch (error) {
    next(error);
  }
};

export const previewCheckout = async (req, res, next) => {
  try {
    const cart = await getPopulatedCart(req.user._id);

    if (!cart?.items?.length) {
      res.status(400);
      throw new Error("Your cart is empty.");
    }

    const orderItems = buildOrderItems(cart.items);
    const checkoutOptions = getCheckoutOptions(req.query, { fromQuery: true });
    const totals = calculateCheckoutTotals(orderItems, checkoutOptions);

    res.json({
      data: {
        items: orderItems,
        ...totals,
        portoneAmount: toPortoneAmount(totals.total),
      },
    });
  } catch (error) {
    next(error);
  }
};

const applyStatusTimestamps = (order, status) => {
  const now = new Date();
  if (status === "paid" && !order.paidAt) order.paidAt = now;
  if (status === "shipped") order.shippedAt = now;
  if (status === "delivered") order.deliveredAt = now;
  if (status === "cancelled" || status === "refunded") {
    order.cancelledAt = now;
    if (order.payment) order.payment.status = "refunded";
  }
};

export const updateOrder = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      res.status(404);
      throw new Error("Order not found.");
    }

    const { status, shippingAddress, customerNote, cancelReason, payment } = req.body;

    if (status !== undefined) {
      if (!ORDER_STATUSES.includes(status)) {
        res.status(400);
        throw new Error("Invalid order status.");
      }
      order.status = status;
      applyStatusTimestamps(order, status);
      if (cancelReason !== undefined) {
        order.cancelReason = cancelReason?.trim() || "";
      }
    }

    if (shippingAddress) {
      const normalized = normalizeShippingAddress(shippingAddress);
      validateShippingAddress(normalized, res);
      order.shippingAddress = normalized;
    }

    if (customerNote !== undefined) {
      order.customerNote = customerNote?.trim() || "";
    }

    if (cancelReason !== undefined && status === undefined) {
      order.cancelReason = cancelReason?.trim() || "";
    }

    if (payment) {
      if (payment.method && !PAYMENT_METHODS.includes(payment.method)) {
        res.status(400);
        throw new Error("Invalid payment method.");
      }
      if (payment.method) order.payment.method = payment.method;
      if (payment.status) order.payment.status = payment.status;
      if (payment.provider !== undefined) order.payment.provider = payment.provider?.trim() || "";
      if (payment.transactionId !== undefined) {
        order.payment.transactionId = payment.transactionId?.trim() || "";
      }
      if (payment.paidAmount !== undefined) order.payment.paidAmount = payment.paidAmount;
      if (payment.currency !== undefined) order.payment.currency = payment.currency?.trim() || "USD";
      if (payment.paidAt !== undefined) order.payment.paidAt = payment.paidAt;
    }

    await order.save();
    await populateOrder(order);

    res.json({ message: "Order updated.", data: order });
  } catch (error) {
    next(error);
  }
};

export const deleteOrder = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      res.status(404);
      throw new Error("Order not found.");
    }

    await order.deleteOne();

    res.json({ message: "Order deleted.", data: { _id: req.params.id } });
  } catch (error) {
    next(error);
  }
};
