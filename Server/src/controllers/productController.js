import Product, { PRODUCT_CATEGORIES } from "../models/Product.js";

const buildCreatePayload = (body) => {
  const { sku, name, price, category, image, description } = body;

  if (!sku?.trim() || !name?.trim() || price === undefined || price === "" || !category || !image?.trim()) {
    const error = new Error("sku, name, price, category, and image are required.");
    error.statusCode = 400;
    throw error;
  }

  if (!PRODUCT_CATEGORIES.includes(category)) {
    const error = new Error("Category must be one of: 상의, 하의, 악세사리");
    error.statusCode = 400;
    throw error;
  }

  const numericPrice = Number(price);
  if (Number.isNaN(numericPrice) || numericPrice < 0) {
    const error = new Error("Price must be zero or greater.");
    error.statusCode = 400;
    throw error;
  }

  return {
    sku: sku.trim(),
    name: name.trim(),
    price: numericPrice,
    category,
    image: image.trim(),
    description: description?.trim() || "",
  };
};

const buildUpdatePayload = (body) => {
  const payload = {};
  const { sku, name, price, category, image, description } = body;

  if (sku !== undefined) {
    if (!sku?.trim()) {
      const error = new Error("SKU cannot be empty.");
      error.statusCode = 400;
      throw error;
    }
    payload.sku = sku.trim();
  }

  if (name !== undefined) {
    if (!name?.trim()) {
      const error = new Error("Product name cannot be empty.");
      error.statusCode = 400;
      throw error;
    }
    payload.name = name.trim();
  }

  if (price !== undefined) {
    const numericPrice = Number(price);
    if (Number.isNaN(numericPrice) || numericPrice < 0) {
      const error = new Error("Price must be zero or greater.");
      error.statusCode = 400;
      throw error;
    }
    payload.price = numericPrice;
  }

  if (category !== undefined) {
    if (!PRODUCT_CATEGORIES.includes(category)) {
      const error = new Error("Category must be one of: 상의, 하의, 악세사리");
      error.statusCode = 400;
      throw error;
    }
    payload.category = category;
  }

  if (image !== undefined) {
    if (!image?.trim()) {
      const error = new Error("Image cannot be empty.");
      error.statusCode = 400;
      throw error;
    }
    payload.image = image.trim();
  }

  if (description !== undefined) {
    payload.description = description?.trim() || "";
  }

  if (Object.keys(payload).length === 0) {
    const error = new Error("No valid fields provided for update.");
    error.statusCode = 400;
    throw error;
  }

  return payload;
};

export const getProducts = async (req, res, next) => {
  try {
    const limit = Math.min(Number(req.query.limit) || 0, 100) || undefined;
    const filter = {};

    if (req.query.category) {
      if (!PRODUCT_CATEGORIES.includes(req.query.category)) {
        res.status(400);
        throw new Error("Category must be one of: 상의, 하의, 악세사리");
      }
      filter.category = req.query.category;
    }

    let query = Product.find(filter).sort({ createdAt: -1 });
    if (limit) query = query.limit(limit);
    const products = await query;
    res.json({ count: products.length, data: products });
  } catch (error) {
    next(error);
  }
};

export const getProductById = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      res.status(404);
      throw new Error("Product not found");
    }
    res.json({ data: product });
  } catch (error) {
    next(error);
  }
};

export const registerProduct = async (req, res, next) => {
  try {
    const payload = buildCreatePayload(req.body);

    const existing = await Product.findOne({ sku: payload.sku.toUpperCase() });
    if (existing) {
      res.status(409);
      throw new Error("SKU already exists.");
    }

    const product = await Product.create(payload);
    res.status(201).json({
      message: "Product registered successfully.",
      data: product,
    });
  } catch (error) {
    if (error.statusCode) res.status(error.statusCode);
    if (error.code === 11000) {
      res.status(409);
      return next(new Error("SKU already exists."));
    }
    next(error);
  }
};

export const createProduct = registerProduct;

export const updateProduct = async (req, res, next) => {
  try {
    const payload = buildUpdatePayload(req.body);
    const product = await Product.findByIdAndUpdate(req.params.id, payload, {
      new: true,
      runValidators: true,
    });
    if (!product) {
      res.status(404);
      throw new Error("Product not found");
    }
    res.json({ message: "Product updated successfully.", data: product });
  } catch (error) {
    if (error.statusCode) res.status(error.statusCode);
    if (error.code === 11000) {
      res.status(409);
      return next(new Error("SKU already exists."));
    }
    next(error);
  }
};

export const deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) {
      res.status(404);
      throw new Error("Product not found");
    }
    res.json({ message: "Product deleted successfully.", data: product });
  } catch (error) {
    next(error);
  }
};
