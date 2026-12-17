import { predictCropPrice } from "../Services/pricePrediction.service.js";

export const getCropPriceEstimate = (req, res) => {
  const cropName = String(req.query.crop || "").trim();
  const targetYear =
    req.query.year === undefined
      ? new Date().getFullYear()
      : Number(req.query.year);

  if (!cropName) {
    return res.status(400).json({
      success: false,
      message: "Crop name is required",
    });
  }

  if (!Number.isInteger(targetYear) || targetYear < 2016 || targetYear > 2100) {
    return res.status(400).json({
      success: false,
      message: "Year must be an integer between 2016 and 2100",
    });
  }

  const estimate = predictCropPrice(cropName, targetYear);

  if (!estimate) {
    return res.status(404).json({
      success: false,
      message: "No price history found for this crop",
    });
  }

  return res.status(200).json({ success: true, estimate });
};
