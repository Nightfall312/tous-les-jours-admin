const sharp = require("sharp");
const mongoose = require("mongoose");
const { randomUUID } = require("crypto");
const { Readable } = require("stream");
const { pipeline } = require("stream/promises");
const { getImageBucket } = require("../config/gridfs");

const MAX_IMAGE_SIZE = 250 * 1024;

const optimizeImage = async (buffer) => {
  const metadata = await sharp(buffer).metadata();

  const allowedFormats = ["jpeg", "png", "webp"];

  if (!allowedFormats.includes(metadata.format)) {
    throw new Error("Unsupported image format");
  }

  const sizes = [1000, 800, 600];
  const qualities = [75, 65, 55];

  for (const size of sizes) {
    for (const quality of qualities) {
      const optimized = await sharp(buffer)
        .rotate()
        .resize({
          width: size,
          height: size,
          fit: "inside",
          withoutEnlargement: true,
        })
        .webp({ quality })
        .toBuffer();

      if (optimized.length <= MAX_IMAGE_SIZE) {
        return optimized;
      }
    }
  }

  throw new Error("Image could not be compressed sufficiently");
};

const uploadImage = async (buffer) => {
  const optimizedBuffer = await optimizeImage(buffer);
  const bucket = getImageBucket();

  const uploadStream = bucket.openUploadStream(
    `${randomUUID()}.webp`,
    {
      metadata: {
        contentType: "image/webp",
        originalSize: buffer.length,
        optimizedSize: optimizedBuffer.length,
      },
    }
  );

  await pipeline(
    Readable.from([optimizedBuffer]),
    uploadStream
  );

  return `/api/images/${uploadStream.id.toString()}`;
};

const deleteImage = async (imagePath) => {
  const match = /^\/api\/images\/([a-fA-F0-9]{24})$/.exec(
    imagePath
  );

  if (!match) return false;

  const bucket = getImageBucket();
  const imageId = new mongoose.Types.ObjectId(match[1]);

  const files = await bucket.find({ _id: imageId }).toArray();

  if (!files.length) return false;

  await bucket.delete(imageId);

  return true;
};

module.exports = {
  optimizeImage,
  uploadImage,
  deleteImage,
};