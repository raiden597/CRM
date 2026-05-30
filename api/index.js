const express = require("express");

const app = express();
app.use(express.json());

// ─── Turso HTTP helper ────────────────────────────────────────────────────────
async function sql(query, args = []) {
  const url = `${process.env.TURSO_DATABASE_URL}/v2/pipeline`;
  const token = process.env.TURSO_AUTH_TOKEN;

  const body = {
    requests: [
      {
        type: "execute",
        stmt: { sql: query, args: args.map((v) => ({ type: "text", value: String(v ?? "") })) },
      },
      { type: "close" },
    ],
  };

  const res = await fetch(url.replace("libsql://", "https://"), {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Turso error ${res.status}: ${text}`);
  }

  const data = await res.json();
  const result = data.results?.[0]?.response?.result;

  if (!result) return { rows: [], lastInsertRowid: null };

  const cols = result.cols.map((c) => c.name);
  const rows = result.rows.map((row) =>
    Object.fromEntries(row.map((cell, i) => [cols[i], cell?.value ?? null]))
  );
  const lastInsertRowid = result.last_insert_rowid ?? null;

  return { rows, lastInsertRowid };
}

// ─── Init table ───────────────────────────────────────────────────────────────
async function init() {
  await sql(`
    CREATE TABLE IF NOT EXISTS leads (
      id           INTEGER PRIMARY KEY AUTOINCREMENT,
      name         TEXT    NOT NULL,
      phone        TEXT    NOT NULL,
      note         TEXT    DEFAULT '',
      status       TEXT    DEFAULT 'Warm',
      followUpDate TEXT    DEFAULT ''
    )
  `);
}

// ─── Routes ───────────────────────────────────────────────────────────────────

app.get("/leads", async (req, res) => {
  try {
    await init();
    const { rows } = await sql("SELECT * FROM leads ORDER BY id DESC");
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

app.get("/followups/today", async (req, res) => {
  try {
    await init();
    const today = new Date().toISOString().split("T")[0];
    const { rows } = await sql("SELECT * FROM leads WHERE followUpDate = ? ORDER BY id DESC", [today]);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

app.post("/leads", async (req, res) => {
  try {
    await init();
    const { name, phone, note = "", status = "Warm", followUpDate = "" } = req.body;
    if (!name || !phone) return res.status(400).json({ error: "name and phone are required" });
    const { lastInsertRowid } = await sql(
      "INSERT INTO leads (name, phone, note, status, followUpDate) VALUES (?, ?, ?, ?, ?)",
      [name, phone, note, status, followUpDate]
    );
    const { rows } = await sql("SELECT * FROM leads WHERE id = ?", [lastInsertRowid]);
    res.status(201).json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

app.put("/leads/:id", async (req, res) => {
  try {
    await init();
    const { id } = req.params;
    const { name, phone, note, status, followUpDate } = req.body;
    const { rows: existing } = await sql("SELECT * FROM leads WHERE id = ?", [id]);
    if (!existing[0]) return res.status(404).json({ error: "Lead not found" });
    const e = existing[0];
    await sql(
      "UPDATE leads SET name=?, phone=?, note=?, status=?, followUpDate=? WHERE id=?",
      [name ?? e.name, phone ?? e.phone, note ?? e.note, status ?? e.status, followUpDate ?? e.followUpDate, id]
    );
    const { rows } = await sql("SELECT * FROM leads WHERE id = ?", [id]);
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

app.delete("/leads/:id", async (req, res) => {
  try {
    await init();
    const { rows } = await sql("SELECT * FROM leads WHERE id = ?", [req.params.id]);
    if (!rows[0]) return res.status(404).json({ error: "Lead not found" });
    await sql("DELETE FROM leads WHERE id = ?", [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = app;