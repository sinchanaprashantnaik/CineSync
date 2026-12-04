
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const { createClient } = require("@supabase/supabase-js");

const app = express();

app.use(cors({
    origin: "http://localhost:5173"
}));

app.use(express.json());

const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SERVICE_KEY
);

const tables = [
    "productions",
    "scripts",
    "casting",
    "schedules",
    "tasks"
];

app.get("/", (req, res) => {
    res.send("CineSync Backend is Running!");
});

// Retrieve records
app.get("/api/:table", async (req, res) => {
    const table = req.params.table;

    if (!tables.includes(table))
        return res.status(400).json({ error: "Invalid table" });

    const { data, error } = await supabase
        .from(table)
        .select("*")
        .order("id", { ascending: false });

    if (error)
        return res.status(400).json({ error: error.message });

    res.json(data);
});

// Add records
app.post("/api/:table", async (req, res) => {
    const table = req.params.table;

    if (!tables.includes(table))
        return res.status(400).json({ error: "Invalid table" });

    const { data, error } = await supabase
        .from(table)
        .insert(req.body)
        .select();

    if (error)
        return res.status(400).json({ error: error.message });

    res.json(data);
});

// Update records
app.put("/api/:table/:id", async (req, res) => {
    const { table, id } = req.params;

    if (!tables.includes(table))
        return res.status(400).json({ error: "Invalid table" });

    const { data, error } = await supabase
        .from(table)
        .update(req.body)
        .eq("id", id)
        .select();

    if (error)
        return res.status(400).json({ error: error.message });

    res.json(data);
});

// Delete records
app.delete("/api/:table/:id", async (req, res) => {
    const { table, id } = req.params;

    if (!tables.includes(table))
        return res.status(400).json({ error: "Invalid table" });

    const { error } = await supabase
        .from(table)
        .delete()
        .eq("id", id);

    if (error)
        return res.status(400).json({ error: error.message });

    res.json({ message: "Deleted successfully" });
});

app.listen(process.env.PORT || 5000, "127.0.0.1", () => {
    console.log("CineSync backend running on port 5000");
});
