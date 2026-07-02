import Product from '../models/Product.js';
import asyncHandler from '../utils/asyncHandler.js';
import ApiError from '../utils/ApiError.js';

// @desc    Get all products (supports ?search=&category=)
// @route   GET /api/products
export const getProducts = asyncHandler(async (req, res) => {
  const { search, category } = req.query;
  const query = {};

  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { code: { $regex: search, $options: 'i' } },
      { category: { $regex: search, $options: 'i' } },
    ];
  }

  if (category && category !== 'All') {
    query.category = category;
  }

  const products = await Product.find(query).sort({ createdAt: -1 });
  res.status(200).json({ success: true, count: products.length, data: products });
});

// @desc    Get single product
// @route   GET /api/products/:id
export const getProductById = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) throw new ApiError(404, 'Product not found');
  res.status(200).json({ success: true, data: product });
});

// @desc    Create product
// @route   POST /api/products
export const createProduct = asyncHandler(async (req, res) => {
  const { name, code, category, image, stockQuantity, price } = req.body;

  if (!name || !code || !category || price === undefined) {
    throw new ApiError(400, 'name, code, category and price are required');
  }

  const existing = await Product.findOne({ code: code.trim().toUpperCase() });
  if (existing) throw new ApiError(409, `Product code '${code}' already exists`);

  const product = await Product.create({
    name,
    code,
    category,
    image,
    stockQuantity: stockQuantity ?? 0,
    price,
  });

  res.status(201).json({ success: true, data: product });
});

// @desc    Update product
// @route   PUT /api/products/:id
export const updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) throw new ApiError(404, 'Product not found');

  const { name, code, category, image, stockQuantity, price } = req.body;

  if (code && code.trim().toUpperCase() !== product.code) {
    const dup = await Product.findOne({ code: code.trim().toUpperCase() });
    if (dup) throw new ApiError(409, `Product code '${code}' already exists`);
  }

  product.name = name ?? product.name;
  product.code = code ?? product.code;
  product.category = category ?? product.category;
  product.image = image ?? product.image;
  product.stockQuantity = stockQuantity ?? product.stockQuantity;
  product.price = price ?? product.price;

  const updated = await product.save();
  res.status(200).json({ success: true, data: updated });
});

// @desc    Delete product
// @route   DELETE /api/products/:id
export const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) throw new ApiError(404, 'Product not found');
  await product.deleteOne();
  res.status(200).json({ success: true, data: { id: req.params.id } });
});
