const { HttpError } = require("./errors");

const GENDERIZE_BASE_URL = "https://api.genderize.io";
const UPSTREAM_TIMEOUT_MS = 5000;

async function fetchGenderizePrediction(name) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), UPSTREAM_TIMEOUT_MS);

  try {
    const url = new URL(GENDERIZE_BASE_URL);
    url.searchParams.set("name", name);

    const response = await fetch(url, {
      method: "GET",
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new HttpError(502, "Failed to fetch prediction from upstream service");
    }

    let payload;
    try {
      payload = await response.json();
    } catch {
      throw new HttpError(502, "Received invalid response from upstream service");
    }

    return payload;
  } catch (error) {
    if (error instanceof HttpError) {
      throw error;
    }

    if (error.name === "AbortError") {
      throw new HttpError(502, "Upstream service timeout");
    }

    throw new HttpError(502, "Unable to reach upstream prediction service");
  } finally {
    clearTimeout(timeoutId);
  }
}

module.exports = {
  fetchGenderizePrediction,
};
