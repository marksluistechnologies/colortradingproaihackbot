const AIRTABLE_TOKEN = process.env.AIRTABLE_TOKEN;
const BASE_ID = process.env.AIRTABLE_BASE_ID || "appB2d7ZTqxKnLHFz";
const TABLE_NAME = process.env.AIRTABLE_TABLE_NAME || "Registered UID";
const FIELD_NAME = process.env.AIRTABLE_FIELD_NAME || "UID";

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  // Handle preflight options request
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  const { uid } = req.query;

  if (!uid) {
    return res.status(400).json({ error: "UID is required" });
  }

  if (!AIRTABLE_TOKEN) {
    return res.status(500).json({ error: "Server missing Airtable PAT configuration." });
  }

  try {
    const filterFormula = `({${FIELD_NAME}}='${uid.trim()}')`;
    const apiEndpoint = `https://api.airtable.com/v0/${BASE_ID}/${encodeURIComponent(TABLE_NAME)}?filterByFormula=${encodeURIComponent(filterFormula)}`;

    const response = await fetch(apiEndpoint, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${AIRTABLE_TOKEN}`,
        'Accept': 'application/json'
      }
    });

    if (!response.ok) {
      const errText = await response.text();
      return res.status(500).json({ error: `Airtable API error ${response.status}`, details: errText });
    }

    const data = await response.json();
    const isValid = data.records && data.records.length > 0;

    return res.status(200).json({ valid: isValid });
  } catch (err) {
    return res.status(500).json({ error: err.message || "Internal server error" });
  }
};