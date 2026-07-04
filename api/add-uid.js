const AIRTABLE_TOKEN = process.env.AIRTABLE_TOKEN;
const BASE_ID = process.env.AIRTABLE_BASE_ID || "appB2d7ZTqxKnLHFz";
const TABLE_NAME = process.env.AIRTABLE_TABLE_NAME || "Registered UID";
const FIELD_NAME = process.env.AIRTABLE_FIELD_NAME || "UID";

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  // Handle preflight options request
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: "Method not allowed. Use POST." });
  }

  const { uid } = req.body || {};

  if (!uid) {
    return res.status(400).json({ error: "UID parameters are required in post body." });
  }

  if (!AIRTABLE_TOKEN) {
    return res.status(500).json({ error: "Server missing Airtable PAT token configuration." });
  }

  try {
    let finalValue = uid.toString().trim();
    if (/^\d+$/.test(finalValue)) {
      finalValue = Number(finalValue);
    }

    const apiEndpoint = `https://api.airtable.com/v0/${BASE_ID}/${encodeURIComponent(TABLE_NAME)}`;

    const bodyPayload = {
      records: [
        {
          fields: {
            [FIELD_NAME]: finalValue
          }
        }
      ]
    };

    const response = await fetch(apiEndpoint, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${AIRTABLE_TOKEN}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(bodyPayload)
    });

    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      return res.status(response.status).json({ 
        error: errData.error?.message || `Airtable write failed with status ${response.status}` 
      });
    }

    const result = await response.json();
    return res.status(200).json({ success: true, record: result });
  } catch (err) {
    return res.status(500).json({ error: err.message || "Internal server error" });
  }
};