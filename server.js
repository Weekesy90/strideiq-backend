const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

const BASE_URL = "https://intervals.icu/api/v1";

app.get("/activities", async (req, res) => {
  const { athleteId, apiKey, oldest, newest } = req.query;

  if (!athleteId || !apiKey) {
    return res.status(400).json({ error: "athleteId and apiKey are required" });
  }

  const fields = "id,name,type,distance,moving_time,average_heartrate,icu_training_load,icu_atl,icu_ctl,start_date_local";
  const url = `${BASE_URL}/athlete/${athleteId}/activities?oldest=${oldest}&newest=${newest}&fields=${fields}`;

  try {
    const response = await fetch(url, {
      headers: {
        Authorization: `ApiKey ${athleteId}:${apiKey}`,
      },
    });

    if (!response.ok) {
      return res.status(response.status).json({ error: `intervals.icu error: ${response.status}` });
    }

    const data = await response.json();
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get("/health", (_, res) => res.json({ status: "ok" }));

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`StrideIQ server running on port ${PORT}`));
