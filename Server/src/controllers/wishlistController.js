import Wishlist from "../models/Wishlist.js";
import Product from "../models/Product.js";

const populateWishlist = (query) =>
  query.populate({
    path: "items.product",
    select: "sku name price category image description",
  });

const getOrCreateWishlist = async (userId) => {
  let wishlist = await Wishlist.findOne({ user: userId });
  if (!wishlist) {
    wishlist = await Wishlist.create({ user: userId, items: [] });
  }
  return wishlist;
};

export const getWishlist = async (req, res, next) => {
  try {
    const wishlist = await getOrCreateWishlist(req.user._id);
    await populateWishlist(wishlist);
    res.json({ data: wishlist });
  } catch (error) {
    next(error);
  }
};

export const addWishlistItem = async (req, res, next) => {
  try {
    const { product: productId } = req.body;

    if (!productId) {
      res.status(400);
      throw new Error("product is required.");
    }

    const product = await Product.findById(productId);
    if (!product) {
      res.status(404);
      throw new Error("Product not found.");
    }

    const wishlist = await getOrCreateWishlist(req.user._id);
    const exists = wishlist.items.some((item) => String(item.product) === String(productId));

    if (exists) {
      res.status(409);
      throw new Error("Product is already in your wishlist.");
    }

    wishlist.items.push({ product: productId });
    await wishlist.save();
    await populateWishlist(wishlist);
    res.status(201).json({ message: "Item added to wishlist.", data: wishlist });
  } catch (error) {
    next(error);
  }
};

export const removeWishlistItem = async (req, res, next) => {
  try {
    const { itemId } = req.params;
    const wishlist = await getOrCreateWishlist(req.user._id);
    const item = wishlist.items.id(itemId);

    if (!item) {
      res.status(404);
      throw new Error("Wishlist item not found.");
    }

    item.deleteOne();
    await wishlist.save();
    await populateWishlist(wishlist);
    res.json({ message: "Item removed from wishlist.", data: wishlist });
  } catch (error) {
    next(error);
  }
};

export const clearWishlist = async (req, res, next) => {
  try {
    const wishlist = await getOrCreateWishlist(req.user._id);
    wishlist.items = [];
    await wishlist.save();
    res.json({ message: "Wishlist cleared.", data: wishlist });
  } catch (error) {
    next(error);
  }
};
