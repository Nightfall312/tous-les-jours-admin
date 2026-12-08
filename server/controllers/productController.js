const Product = require("../models/Product");
const asyncHandler = require("../utils/asyncHandler");

const {
  uploadImage,
  deleteImage,
} = require("../services/imageService");

// Clean up stored images
const cleanupImages = async (images = []) => {
  for (const image of images) {
    try {
      await deleteImage(image);
    } catch (error) {
      console.error("Image cleanup failed:", image, error);
    }
  }
};

// Upload images to MongoDB
const uploadProductImages = async (files = []) => {
  const images = [];

  try {
    for (const file of files) {
      const imagePath = await uploadImage(file.buffer);
      images.push(imagePath);
    }

    return images;
  } catch (error) {
    await cleanupImages(images);
    throw error;
  }
};

// Get all products
const getProducts = asyncHandler(async (req, res) => {
  const products = await Product.find()
    .populate("category")
    .sort({ createdAt: -1 });

  res.json(products);
});

// Get product by ID
const getProductById = asyncHandler(async (req, res) => {
  const product = await Product.findById(
    req.params.id
  ).populate("category");

  if (!product) {
    res.status(404);
    throw new Error("Product not found");
  }

  res.json(product);
});

// Create product
const createProduct = asyncHandler(async (req, res) => {
  let images = [];
  let product;

  try {
    images = await uploadProductImages(req.files);

    product = await Product.create({
      name: req.body.name,
      category: req.body.category,
      productType: req.body.productType,
      description: req.body.description,
      price: Number(req.body.price),
      stock: Number(req.body.stock),

      isFeatured:
        req.body.isFeatured === true ||
        req.body.isFeatured === "true",

      isAvailable:
        req.body.isAvailable === undefined
          ? true
          : req.body.isAvailable === true ||
            req.body.isAvailable === "true",

      images,
    });
  } catch (error) {
    await cleanupImages(images);
    throw error;
  }

  res.status(201).json(product);
});

// Update product
const updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);

  if (!product) {
    res.status(404);
    throw new Error("Product not found");
  }

  const oldImages = [...(product.images || [])];
  let newImages = [];
  let updatedProduct;

  const hasNewImages =
    req.files && req.files.length > 0;

  try {
    product.name =
      req.body.name ?? product.name;

    product.category =
      req.body.category ?? product.category;

    product.productType =
      req.body.productType ?? product.productType;

    product.description =
      req.body.description ?? product.description;

    if (req.body.price !== undefined) {
      product.price = Number(req.body.price);
    }

    if (req.body.stock !== undefined) {
      product.stock = Number(req.body.stock);
    }

    if (req.body.isAvailable !== undefined) {
      product.isAvailable =
        req.body.isAvailable === true ||
        req.body.isAvailable === "true";
    }

    if (req.body.isFeatured !== undefined) {
      product.isFeatured =
        req.body.isFeatured === true ||
        req.body.isFeatured === "true";
    }

    if (hasNewImages) {
      newImages = await uploadProductImages(req.files);
      product.images = newImages;
    }

    updatedProduct = await product.save();
  } catch (error) {
    await cleanupImages(newImages);
    throw error;
  }

  // Delete old images only after successful save
  if (hasNewImages) {
    await cleanupImages(oldImages);
  }

  res.json(updatedProduct);
});

// Delete product
const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);

  if (!product) {
    res.status(404);
    throw new Error("Product not found");
  }

  const images = [...(product.images || [])];

  // Delete product first
  await product.deleteOne();

  // Then clean up associated images
  await cleanupImages(images);

  res.json({
    message: "Product deleted",
  });
});

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
};