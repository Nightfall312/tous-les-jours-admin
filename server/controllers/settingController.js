const Setting = require("../models/Setting");

// Public settings for the customer website
const getPublicSettings = async (req, res) => {
  try {
    const settings = await Setting.findOne().select(
      "bakeryName businessPhone openingHours closingHours deliveryFee enableDelivery deliveryStartTime deliveryEndTime deliveryDuration cookTime facebook instagram -_id"
    );

    // Return schema defaults if settings do not exist yet
    const data = settings || new Setting();

    res.json({
      bakeryName: data.bakeryName,
      businessPhone: data.businessPhone,
      openingHours: data.openingHours,
      closingHours: data.closingHours,
      deliveryFee: data.deliveryFee,
      enableDelivery: data.enableDelivery,
      deliveryStartTime: data.deliveryStartTime,
      deliveryEndTime: data.deliveryEndTime,
      deliveryDuration: data.deliveryDuration,
      cookTime: data.cookTime,
      facebook: data.facebook,
      instagram: data.instagram,
    });
  } catch (error) {
    console.error("Failed to load public settings:", error);

    res.status(500).json({
      message: "Тохиргоо авахад алдаа гарлаа",
    });
  }
};

// Get admin settings
const getSettings = async (req, res) => {
  try {
    let settings = await Setting.findOne();

    if (!settings) {
      settings = await Setting.create({});
    }

    res.json(settings);
  } catch (error) {
    res.status(500).json({
      message: "Тохиргоо авахад алдаа гарлаа",
      error: error.message,
    });
  }
};

// Update admin settings
const updateSettings = async (req, res) => {
  try {
    let settings = await Setting.findOne();

    if (!settings) {
      settings = await Setting.create({});
    }

    const allowedFields = [
      "bakeryName",
      "businessPhone",
      "openingHours",
      "closingHours",
      "deliveryFee",
      "enableDelivery",
      "deliveryStartTime",
      "deliveryEndTime",
      "deliveryDuration",
      "cookTime",
      "facebook",
      "instagram",
    ];

    const body = req.body || {};

    allowedFields.forEach((field) => {
      if (body[field] !== undefined) {
        settings[field] = body[field];
      }
    });

    const updatedSettings = await settings.save();

    res.json(updatedSettings);
  } catch (error) {
    res.status(500).json({
      message: "Тохиргоо хадгалахад алдаа гарлаа",
      error: error.message,
    });
  }
};

module.exports = {
  getPublicSettings,
  getSettings,
  updateSettings,
};