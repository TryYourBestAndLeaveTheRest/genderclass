const express = require("express");
const { fetchGenderizePrediction } = require("../lib/genderizeClient");
const { HttpError } = require("../lib/errors");

const router = express.Router();

function normalizeNameQuery(nameParam) {
  if (Array.isArray(nameParam)) {
    return String(nameParam[0] ?? "");
  }

  return nameParam;
}

router.get("/classify", async (req, res, next) => {
  try {
    const rawName = normalizeNameQuery(req.query.name);

    if (typeof rawName === "undefined") {
      throw new HttpError(400, "Missing or empty name parameter");
    }

    if (typeof rawName !== "string") {
      throw new HttpError(422, "name must be a string");
    }

    const name = rawName.trim();

    if (!name) {
      throw new HttpError(400, "Missing or empty name parameter");
    }

    const upstream = await fetchGenderizePrediction(name);

    if (upstream.gender === null || Number(upstream.count) === 0) {
      throw new HttpError(422, "No prediction available for the provided name");
    }

    const probability = Number(upstream.probability);
    const sampleSize = Number(upstream.count);

    const data = {
      name: String(upstream.name ?? name).toLowerCase(),
      gender: upstream.gender,
      probability,
      sample_size: sampleSize,
      is_confident: probability >= 0.7 && sampleSize >= 100,
      processed_at: new Date().toISOString(),
    };

    return res.status(200).json({
      status: "success",
      data,
    });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
