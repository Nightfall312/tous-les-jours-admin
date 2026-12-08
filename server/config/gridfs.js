const mongoose = require("mongoose");

const getImageBucket = () => {
  if (mongoose.connection.readyState !== 1) {
    throw new Error("MongoDB is not connected");
  }

  return new mongoose.mongo.GridFSBucket(
    mongoose.connection.db,
    {
      bucketName: "images",
    }
  );
};

module.exports = { getImageBucket };