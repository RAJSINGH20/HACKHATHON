import assert from "node:assert/strict";
import { test } from "node:test";
import { predictCropPrice } from "../Services/pricePrediction.service.js";

test("predicts a case-insensitive crop price from historical records", () => {
  const estimate = predictCropPrice(" wheat ", 2026);

  assert.equal(estimate.crop, "Wheat");
  assert.equal(estimate.year, "2026-27");
  assert.equal(estimate.predicted_price_per_kg, 24.81);
  assert.equal(estimate.model, "Linear Regression");
  assert.equal(estimate.training_records, 10);
});

test("returns no estimate for a crop missing from the dataset", () => {
  assert.equal(predictCropPrice("Rice", 2026), null);
});
