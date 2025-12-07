const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());

// ✅ Connect to MongoDB
mongoose
    .connect(process.env.MONGO_URI)
    .then(() => console.log("✅ MongoDB connected"))
    .catch((err) => console.error("MongoDB error:", err));

// ✅ Donor schema & model
const donorSchema = new mongoose.Schema(
    {
        name: String,
        age: Number,
        bloodgroup: String,
        bmi: Number,
        antibiotics: String,
        medical: String,
        infection: String,
        eligibility: String,
    },
    { timestamps: true }
);

const Donor = mongoose.model("Donor", donorSchema);

// ✅ Recipient schema & model
const recipientSchema = new mongoose.Schema(
    {
        name: String,
        diagnosis: String,
        severity: String,
        allergies: String,
        procedure: String,
    },
    { timestamps: true }
);

const Recipient = mongoose.model("Recipient", recipientSchema);

// ---------- ROUTES ----------

// test route
app.get("/", (req, res) => {
    res.send("FecalBiome backend running");
});

// GET all donors
app.get("/api/donors", async (req, res) => {
    try {
        const donors = await Donor.find().lean();
        res.json(donors);
    } catch (err) {
        console.error("Error fetching donors:", err);
        res.status(500).json({ error: "Failed to fetch donors" });
    }
});

// POST new donor
app.post("/api/donors", async (req, res) => {
    try {
        const donor = new Donor(req.body);
        const saved = await donor.save();
        res.status(201).json(saved);
    } catch (err) {
        console.error("Error saving donor:", err);
        res.status(500).json({ error: "Failed to save donor" });
    }
});

// GET all recipients
app.get("/api/recipients", async (req, res) => {
    try {
        const recipients = await Recipient.find().lean();
        res.json(recipients);
    } catch (err) {
        console.error("Error fetching recipients:", err);
        res.status(500).json({ error: "Failed to fetch recipients" });
    }
});

// POST new recipient
app.post("/api/recipients", async (req, res) => {
    try {
        const recipient = new Recipient(req.body);
        const saved = await recipient.save();
        res.status(201).json(saved);
    } catch (err) {
        console.error("Error saving recipient:", err);
        res.status(500).json({ error: "Failed to save recipient" });
    }
});

// ---------- START SERVER ----------
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`🚀 Backend running on port ${PORT}`);
});
