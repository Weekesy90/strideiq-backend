const express = require("express");
const cors = require("cors");

const app = express();

// Explicit CORS — handle preflight OPTIONS requests first
app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", "*");
  res.header("Access-Control-Allow-Methods", "GET, OPTIONS");
  res.header("Access-Control-Allow-Headers", "Content-Type, Authorization");
  if (req.method === "OPTIONS") return res.sendStatus(200);
  next();
});

app.use(cors());
app.use(express.json());

const BASE_URL = "https://intervals.icu/api/v1";

app.get("/", (_, res) => {
  res.json({ status: "ok", message: "StrideIQ backend is running" });
});

app.get("/activities", async (req, res) => {
  const { athleteId, apiKey, oldest, newest } = req.query;

  if (!athleteId || !apiKey) {
    return res.status(400).json({ error: "athleteId and apiKey are required" });
  }

  const fields = "id,name,type,distance,moving_time,average_heartrate,icu_training_load,icu_atl,icu_ctl,start_date_local";
  const url = `${BASE_URL}/athlete/${athleteId}/activities?oldest=${oldest}&newest=${newest}&fields=${fields}`;

  console.log(`Fetching activities for athlete: ${athleteId}`);

  try {
    const response = await fetch(url, {
      headers: {
        Authorization: `ApiKey ${athleteId}:${apiKey}`,
      },
    });

    console.log(`intervals.icu response status: ${response.status}`);

    if (!response.ok) {
      return res.status(response.status).json({ error: `intervals.icu error: ${response.status}` });
    }

    const data = await response.json();
    console.log(`Returning ${data.length} activities`);
    res.json(data);
  } catch (err) {
    console.error("Fetch error:", err.message);
    res.status(500).json({ error: err.message });
  }
});

app.get("/health", (_, res) => res.json({ status: "ok", time: new Date().toISOString() }));

const PORT = process.env.PORT || 3001;
app.listen(PORT, "0.0.0.0", () => console.log(`StrideIQ server running on port ${PORT}`));
