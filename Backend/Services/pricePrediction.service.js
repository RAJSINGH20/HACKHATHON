import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const DATASET_PATH = fileURLToPath(
  new URL("./DATA/crop_prices_last_10_years_per_kg.json", import.meta.url)
);

const dataset = JSON.parse(readFileSync(DATASET_PATH, "utf8"));

export const predictCropPrice = (cropName, targetYear) => {
  const normalizedCropName = String(cropName || "").trim().toLocaleLowerCase();
  const crop = dataset.records.find(
    (record) => record.crop.trim().toLocaleLowerCase() === normalizedCropName
  );

  if (!crop) {
    return null;
  }

  const records = crop.prices.map((entry) => ({
    year: Number(String(entry.year).split("-")[0]),
    price: Number(entry.price_per_kg),
  }));
  const meanYear =
    records.reduce((sum, record) => sum + record.year, 0) / records.length;
  const meanPrice =
    records.reduce((sum, record) => sum + record.price, 0) / records.length;
  const numerator = records.reduce(
    (sum, record) =>
      sum + (record.year - meanYear) * (record.price - meanPrice),
    0
  );
  const denominator = records.reduce(
    (sum, record) => sum + (record.year - meanYear) ** 2,
    0
  );
  const slope = numerator / denominator;
  const intercept = meanPrice - slope * meanYear;
  const predictedPrice = Math.max(0, slope * targetYear + intercept);

  return {
    crop: crop.crop,
    year: `${targetYear}-${String(targetYear + 1).slice(-2)}`,
    predicted_price_per_kg: Number(predictedPrice.toFixed(2)),
    currency: dataset.currency,
    unit: "kg",
    model: "Linear Regression",
    price_type: crop.official_price_type,
    training_records: records.length,
    note: "Historical MSP/FRP trend estimate, not actual mandi price.",
  };
};
