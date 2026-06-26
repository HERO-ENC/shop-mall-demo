import Cart from "../models/Cart.js";
import Product from "../models/Product.js";

const populateCart = (query) =>
  query.populate({
    path: "items.product",
    select: "sku name price category image description",
  });

const getOrCreateCart = async (userId) => {
  let cart = await Cart.findOne({ user: userId });
  if (!cart) {
    cart = await Cart.create({ user: userId, items: [] });
  }
  return cart;
};

const normalizeItemOptions = (body) => ({
  fit: body.fit?.trim() || "",
  color: body.color?.trim() || "",
  neckSize: body.neckSize?.trim() || "",
  sleeveLength: body.sleeveLength?.trim() || "",
});

const isSameCartItem = (item, productId, options) =>
  String(item.product) === String(productId) &&
  item.fit === options.fit &&
  item.color === options.color &&
  item.neckSize === options.neckSize &&
  item.sleeveLength === options.sleeveLength;

export const getCart = async (req, res, next) => {
  try {
    const cart = await getOrCreateCart(req.user._id);
    await populateCart(cart);
    res.json({ data: cart });
  } catch (error) {
    next(error);
  }
};

export const addCartItem = async (req, res, next) => {
  try {
    const { product: productId, quantity } = req.body;

    if (!productId) {
      res.status(400);
      throw new Error("product is required.");
    }

    const product = await Product.findById(productId);
    if (!product) {
      res.status(404);
      throw new Error("Product not found.");
    }

    const qty = Number(quantity) || 1;
    if (Number.isNaN(qty) || qty < 1) {
      res.status(400);
      throw new Error("Quantity must be at least 1.");
    }

    const options = normalizeItemOptions(req.body);
    const cart = await getOrCreateCart(req.user._id);

    const existing = cart.items.find((item) =>
      isSameCartItem(item, productId, options)
    );

    if (existing) {
      existing.quantity += qty;
    } else {
      cart.items.push({
        product: productId,
        quantity: qty,
        ...options,
      });
    }

    await cart.save();
    await populateCart(cart);
    res.status(201).json({ message: "Item added to cart.", data: cart });
  } catch (error) {
    next(error);
  }
};

export const updateCartItem = async (req, res, next) => {
  try {
    const { itemId } = req.params;
    const cart = await getOrCreateCart(req.user._id);
    const item = cart.items.id(itemId);

    if (!item) {
      res.status(404);
      throw new Error("Cart item not found.");
    }

    if (req.body.quantity !== undefined) {
      const qty = Number(req.body.quantity);
      if (Number.isNaN(qty) || qty < 1) {
        res.status(400);
        throw new Error("Quantity must be at least 1.");
      }
      item.quantity = qty;
    }

    if (req.body.fit !== undefined) item.fit = req.body.fit?.trim() || "";
    if (req.body.color !== undefined) item.color = req.body.color?.trim() || "";
    if (req.body.neckSize !== undefined) item.neckSize = req.body.neckSize?.trim() || "";
    if (req.body.sleeveLength !== undefined) {
      item.sleeveLength = req.body.sleeveLength?.trim() || "";
    }

    await cart.save();
    await populateCart(cart);
    res.json({ message: "Cart item updated.", data: cart });
  } catch (error) {
    next(error);
  }
};

export const removeCartItem = async (req, res, next) => {
  try {
    const { itemId } = req.params;
    const cart = await getOrCreateCart(req.user._id);
    const item = cart.items.id(itemId);

    if (!item) {
      res.status(404);
      throw new Error("Cart item not found.");
    }

    item.deleteOne();
    await cart.save();
    await populateCart(cart);
    res.json({ message: "Cart item removed.", data: cart });
  } catch (error) {
    next(error);
  }
};

export const clearCart = async (req, res, next) => {
  try {
    const cart = await getOrCreateCart(req.user._id);
    cart.items = [];
    await cart.save();
    res.json({ message: "Cart cleared.", data: cart });
  } catch (error) {
    next(error);
  }
};
