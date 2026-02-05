const express = require("express");
const Barcode = require("../models/Barcode");
const router = express.Router();

/**
 * SAVE BARCODE
 */
router.post("/", async (req, res) => {
  const { code, type } = req.body;

  if (!code) {
    return res.status(400).json({ message: "Invalid barcode" });
  }

  try {
    const barcode = await Barcode.findOneAndUpdate(
      { code },
      { type, scannedAt: new Date() },
      { upsert: true, new: true }
    );

    res.json(barcode);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

/**
 * GET BARCODE LIST (search + filter + pagination)
 */
router.get("/", async (req, res) => {
  const { search, type, from, to, page = 1, limit = 10 } = req.query;

  let query = {};

  if (search) {
    query.code = { $regex: search, $options: "i" };
  }

  if (type) {
    query.type = type;
  }

  if (from || to) {
    query.scannedAt = {};
    if (from) query.scannedAt.$gte = new Date(from);
    if (to) query.scannedAt.$lte = new Date(to);
  }

  const barcodes = await Barcode.find(query)
    .sort({ scannedAt: -1 })
    .skip((page - 1) * limit)
    .limit(Number(limit));

  const total = await Barcode.countDocuments(query);

  res.json({ barcodes, total });
});

module.exports = router;
