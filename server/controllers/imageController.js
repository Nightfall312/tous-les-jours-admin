const mongoose = require("mongoose");
const { pipeline } = require("stream/promises");
const { getImageBucket } = require("../config/gridfs");

const getImage = async (req, res) => {
  try {
    const { id } = req.params;

    if (!/^[a-fA-F0-9]{24}$/.test(id)) {
      return res.status(400).json({
        message: "Invalid image ID",
      });
    }

    const imageId = new mongoose.Types.ObjectId(id);
    const bucket = getImageBucket();

    const files = await bucket
      .find({ _id: imageId })
      .limit(1)
      .toArray();

    if (!files.length) {
      return res.status(404).json({
        message: "Image not found",
      });
    }

    const file = files[0];

    res.set({
      "Content-Type": "image/webp",
      "Content-Length": file.length.toString(),
      "Cache-Control": "public, max-age=86400",
      "X-Content-Type-Options": "nosniff",
    });

    await pipeline(
      bucket.openDownloadStream(imageId),
      res
    );
  } catch (error) {
    console.error("Image retrieval error:", error);

    if (!res.headersSent && !res.destroyed) {
      return res.status(500).json({
        message: "Failed to retrieve image",
      });
    }
  }
};

module.exports = { getImage };