import React, { useState, useEffect } from "react";
import "./App.css";

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  // FIRST page after login → dashboard
  const [currentPage, setCurrentPage] = useState("dashboard");

  // Shared data across pages (now synced with backend)
  const [donors, setDonors] = useState([]);
  const [recipients, setRecipients] = useState([]);

  // Gut score (editable in GutReport)
  const [gutScore, setGutScore] = useState(76);

  // 🔹 Fetch donors + recipients once from backend when app starts
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [donorRes, recipientRes] = await Promise.all([
          fetch(fetch("https://fecalbiome-app.onrender.com/api/donors")
          ),
          fetch(fetch("https://fecalbiome-app.onrender.com/api/recipients")
          ),
        ]);

        const [donorData, recipientData] = await Promise.all([
          donorRes.json(),
          recipientRes.json(),
        ]);

        setDonors(donorData);
        setRecipients(recipientData);
      } catch (err) {
        console.error("Failed to fetch initial data from backend", err);
      }
    };

    fetchData();
  }, []);

  const pages = {
    checker: <DailyChecker />,
    dashboard: <Dashboard />,
    donors: <DonorForm donors={donors} setDonors={setDonors} />,
    recipients: (
      <RecipientForm recipients={recipients} setRecipients={setRecipients} />
    ),
    match: <MatchPage donors={donors} recipients={recipients} />,
    report: <GutReport gutScore={gutScore} setGutScore={setGutScore} />,
    progress: <Progress />,
    about: <About />,
  };

  if (!isLoggedIn) {
    return <LoginScreen onLogin={() => setIsLoggedIn(true)} />;
  }

  return (
    <div className="layout">
      <Sidebar currentPage={currentPage} setCurrentPage={setCurrentPage} />
      <div className="content">{pages[currentPage]}</div>
    </div>
  );
}

/* ---------------- LOGIN SCREEN ---------------- */

function LoginScreen({ onLogin }) {
  const [email, setEmail] = useState("demo@fecalbiome.com");
  const [password, setPassword] = useState("password123");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (email && password) onLogin();
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-right">
          <div className="auth-header">
            <div className="auth-avatar">FB</div>
            <div className="auth-app-name">FecalBiome Planner</div>
            <p className="auth-tagline">
              A clinical-style planner for daily checks, recipients, donors,
              matching and gut-health tracking.
            </p>
          </div>

          <h2>Sign in</h2>
          <p className="auth-sub">Prototype login – any email + password.</p>

          <form className="form" onSubmit={handleSubmit}>
            <label>
              Email
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="you@example.com"
              />
            </label>
            <label>
              Password
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="••••••••"
              />
            </label>
            <button className="primary-btn full-width" type="submit">
              Enter Planner
            </button>
          </form>

          <p className="auth-hint">
            Demo: <code>demo@fecalbiome.com</code> / <code>password123</code>
          </p>
        </div>
      </div>
    </div>
  );
}

/* ---------------- SIDEBAR ---------------- */

function Sidebar({ currentPage, setCurrentPage }) {
  const items = [
    { id: "dashboard", label: "Dashboard" }, // first
    { id: "checker", label: "Daily Checker" },
    { id: "donors", label: "Donor Registration" },
    { id: "recipients", label: "Recipient Registration" },
    { id: "match", label: "Matching (Demo)" },
    { id: "report", label: "Gut Report" },
    { id: "progress", label: "Progress" },
    { id: "about", label: "About & Lifestyle" },
  ];

  return (
    <aside className="sidebar">
      <h2 className="sidebar-title">FecalBiome</h2>
      {items.map((item) => (
        <button
          key={item.id}
          className={
            currentPage === item.id ? "side-btn side-btn-active" : "side-btn"
          }
          onClick={() => setCurrentPage(item.id)}
        >
          {item.label}
        </button>
      ))}
      <div className="sidebar-footer">
        <p className="sidebar-note">
          Prototype only. No actual FMT or autonomous medical decisions are
          performed inside this app.
        </p>
      </div>
    </aside>
  );
}

/* ---------------- DAILY CHECKER (STEP 1) ---------------- */

function DailyChecker() {
  const [form, setForm] = useState({
    stool: "",
    pain: "",
    days: "",
    fever: "No",
  });
  const [result, setResult] = useState("");

  const handle = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleCheck = (e) => {
    e.preventDefault();
    const daysNum = Number(form.days || 0);
    let message =
      "Please complete the form with your current status to see a summary.";

    const redFlag =
      form.pain === "Severe" || form.fever === "Yes" || daysNum >= 7;

    if (redFlag) {
      message =
        "There are some points that should be discussed with a doctor (severe pain / fever / symptoms for a week or more). This app cannot decide treatment – please seek medical advice.";
    } else if (form.stool || form.pain || form.days) {
      message =
        "Current status looks mild from this basic check. You can log this in Progress and, if problems continue, consider registering as a recipient for closer follow-up with a clinician.";
    }

    setResult(message);
  };

  return (
    <div className="card">
      <h2>Daily Gut Health Checker</h2>
      <p className="subtitle">
        Step 1 – Quickly capture how you are feeling today. This is only a
        simple tracker, not a diagnosis.
      </p>

      <form className="form" onSubmit={handleCheck}>
        <div className="form-grid">
          <label>
            Stool consistency (self-reported)
            <select name="stool" value={form.stool} onChange={handle}>
              <option value="">Select</option>
              <option>Normal</option>
              <option>Loose</option>
              <option>Hard</option>
              <option>Mixed / varies</option>
            </select>
          </label>
          <label>
            Abdominal pain
            <select name="pain" value={form.pain} onChange={handle}>
              <option value="">Select</option>
              <option>None</option>
              <option>Mild</option>
              <option>Moderate</option>
              <option>Severe</option>
            </select>
          </label>
          <label>
            How many days have you felt like this?
            <input
              name="days"
              type="number"
              value={form.days}
              onChange={handle}
              placeholder="e.g., 2"
            />
          </label>
          <label>
            Fever
            <select name="fever" value={form.fever} onChange={handle}>
              <option>No</option>
              <option>Yes</option>
            </select>
          </label>
        </div>

        <button className="primary-btn" type="submit">
          Check today&apos;s status
        </button>
      </form>

      {result && (
        <p className="warning-text" style={{ marginTop: "16px" }}>
          {result}
        </p>
      )}

      <h3 style={{ marginTop: "18px" }}>How this connects to the app</h3>
      <ul className="list">
        <li>
          Use this checker daily, then record important days in the{" "}
          <strong>Progress</strong> page.
        </li>
        <li>
          If symptoms are frequent / severe, the person could be added as a{" "}
          <strong>Recipient</strong> for structured monitoring.
        </li>
        <li>
          Clinicians can then look at possible <strong>Donors</strong> using the
          donor registration and matching workflow.
        </li>
      </ul>
    </div>
  );
}

/* ---------------- DASHBOARD ---------------- */

function Dashboard() {
  return (
    <div className="card">
      <h2>Clinical Dashboard</h2>
      <p className="subtitle">
        Overview of the planner: daily checks → recipients → donors → matching →
        follow-up.
      </p>

      <div className="dashboard-row">
        <div className="dashboard-box">
          <h3>Step 1 – Daily check</h3>
          <p>Log basic gut status every day in the Daily Checker & Progress.</p>
        </div>
        <div className="dashboard-box">
          <h3>Step 2 – Recipients</h3>
          <p>Patients with persistent issues are registered as recipients.</p>
        </div>
        <div className="dashboard-box">
          <h3>Step 3 – Donors & Matching</h3>
          <p>
            Screen potential donors and see how a decision-support matching tool
            could work.
          </p>
        </div>
      </div>
    </div>
  );
}

/* ---------------- DONOR FORM PAGE (CONNECTED TO BACKEND) ---------------- */

function DonorForm({ donors, setDonors }) {
  const [form, setForm] = useState({
    name: "",
    age: "",
    bloodgroup: "",
    bmi: "",
    antibiotics: "No",
    medical: "",
    infection: "Pass",
  });

  const [loading, setLoading] = useState(false);

  const handle = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.age) {
      alert("Name and age are required.");
      return;
    }

    let eligibility = "Eligible";
    if (form.infection === "Fail" || form.antibiotics === "Yes") {
      eligibility = "Not eligible (screen / recent antibiotics)";
    }

    const payload = {
      ...form,
      eligibility,
    };

    try {
      setLoading(true);
      const res = await fetch("http://localhost:5000/api/donors", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const savedDonor = await res.json();
      // update React state using backend response
      setDonors((prev) => [...prev, savedDonor]);

      setForm({
        name: "",
        age: "",
        bloodgroup: "",
        bmi: "",
        antibiotics: "No",
        medical: "",
        infection: "Pass",
      });
    } catch (err) {
      console.error("Error saving donor:", err);
      alert("Could not save donor to backend. Check if server is running.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card">
      <h2>Donor Clinical Registration</h2>
      <p className="subtitle">
        Step 3 – Capture potential donor details and run simple eligibility
        rules. Data now comes from the backend (Node + Express).
      </p>

      <form className="form" onSubmit={submit}>
        <div className="form-grid">
          <label>
            Donor Name
            <input
              name="name"
              value={form.name}
              onChange={handle}
              required
            />
          </label>
          <label>
            Age
            <input
              name="age"
              type="number"
              value={form.age}
              onChange={handle}
              required
            />
          </label>
          <label>
            Blood Group
            <input
              name="bloodgroup"
              value={form.bloodgroup}
              onChange={handle}
              placeholder="e.g., O+, A+"
            />
          </label>
          <label>
            BMI
            <input
              name="bmi"
              type="number"
              value={form.bmi}
              onChange={handle}
              placeholder="e.g., 22.5"
            />
          </label>
          <label>
            Recent antibiotics (last 3 months)
            <select
              name="antibiotics"
              value={form.antibiotics}
              onChange={handle}
            >
              <option>No</option>
              <option>Yes</option>
            </select>
          </label>
          <label>
            Chronic medical conditions
            <input
              name="medical"
              value={form.medical}
              onChange={handle}
              placeholder="e.g., Diabetes, IBD, none"
            />
          </label>
          <label>
            Infectious screening result
            <select
              name="infection"
              value={form.infection}
              onChange={handle}
            >
              <option>Pass</option>
              <option>Fail</option>
            </select>
          </label>
        </div>

        <button className="primary-btn" type="submit" disabled={loading}>
          {loading ? "Saving..." : "Add Donor"}
        </button>
      </form>

      <h3 style={{ marginTop: "18px" }}>Donor List (from backend)</h3>
      <table className="table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Age</th>
            <th>Blood</th>
            <th>BMI</th>
            <th>Antibiotics</th>
            <th>Chronic</th>
            <th>Screen</th>
            <th>Eligibility</th>
          </tr>
        </thead>
        <tbody>
          {donors.map((d) => (
            <tr key={d.id}>
              <td>{d.name}</td>
              <td>{d.age}</td>
              <td>{d.bloodgroup}</td>
              <td>{d.bmi}</td>
              <td>{d.antibiotics}</td>
              <td>{d.medical}</td>
              <td>{d.infection}</td>
              <td>{d.eligibility}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ---------------- RECIPIENT FORM PAGE (CONNECTED TO BACKEND) ---------------- */

function RecipientForm({ recipients, setRecipients }) {
  const [form, setForm] = useState({
    name: "",
    diagnosis: "",
    severity: "Mild",
    allergies: "",
    procedure: "",
  });

  const [loading, setLoading] = useState(false);

  const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.diagnosis) {
      alert("Name and diagnosis are required.");
      return;
    }

    const payload = {
      ...form,
    };

    try {
      setLoading(true);
      const res = await fetch("http://localhost:5000/api/recipients", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const savedRecipient = await res.json();
      setRecipients((prev) => [...prev, savedRecipient]);

      setForm({
        name: "",
        diagnosis: "",
        severity: "Mild",
        allergies: "",
        procedure: "",
      });
    } catch (err) {
      console.error("Error saving recipient:", err);
      alert("Could not save recipient to backend. Check if server is running.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card">
      <h2>Recipient Clinical Registration</h2>
      <p className="subtitle">
        Step 2 – Patients with persistent symptoms can be registered as
        recipients for structured follow-up. Data is saved via backend.
      </p>

      <form className="form" onSubmit={submit}>
        <div className="form-grid">
          <label>
            Patient Name
            <input
              name="name"
              value={form.name}
              onChange={handle}
              required
            />
          </label>
          <label>
            Diagnosis / Condition
            <input
              name="diagnosis"
              value={form.diagnosis}
              onChange={handle}
              placeholder="e.g., recurrent C. diff, IBS"
              required
            />
          </label>
          <label>
            Severity
            <select
              name="severity"
              value={form.severity}
              onChange={handle}
            >
              <option>Mild</option>
              <option>Moderate</option>
              <option>Severe</option>
            </select>
          </label>
          <label>
            Allergies
            <input
              name="allergies"
              value={form.allergies}
              onChange={handle}
              placeholder="Optional"
            />
          </label>
          <label>
            Planned procedure date
            <input
              type="date"
              name="procedure"
              value={form.procedure}
              onChange={handle}
            />
          </label>
        </div>

        <button className="primary-btn" type="submit" disabled={loading}>
          {loading ? "Saving..." : "Add Recipient"}
        </button>
      </form>

      <h3 style={{ marginTop: "18px" }}>Recipient List (from backend)</h3>
      <table className="table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Diagnosis</th>
            <th>Severity</th>
            <th>Allergies</th>
            <th>Planned date</th>
          </tr>
        </thead>
        <tbody>
          {recipients.map((r) => (
            <tr key={r.id}>
              <td>{r.name}</td>
              <td>{r.diagnosis}</td>
              <td>{r.severity}</td>
              <td>{r.allergies || "-"}</td>
              <td>{r.procedure || "-"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ---------------- MATCHING PAGE (USES BACKEND DATA THROUGH STATE) ---------------- */

function MatchPage({ donors, recipients }) {
  const eligibleDonors = donors.filter((d) => d.eligibility === "Eligible");

  const makeMatches = () => {
    const matches = [];
    if (eligibleDonors.length === 0) return matches;

    let donorIndex = 0;
    recipients.forEach((rec) => {
      const donor = eligibleDonors[donorIndex];
      if (donor) {
        matches.push({ donor, recipient: rec });
        donorIndex = (donorIndex + 1) % eligibleDonors.length;
      }
    });
    return matches;
  };

  const matches = makeMatches();

  return (
    <div className="card">
      <h2>Matching (Planning Demo)</h2>
      <p className="subtitle">
        Example donor–recipient pairing. This is a planning tool only; all real
        decisions stay with clinicians.
      </p>

      {eligibleDonors.length === 0 || recipients.length === 0 ? (
        <p className="info-text">
          Add at least one <strong>eligible</strong> donor and one recipient to
          view demo matches.
        </p>
      ) : (
        <table className="table">
          <thead>
            <tr>
              <th>Recipient</th>
              <th>Diagnosis</th>
              <th>Severity</th>
              <th>Matched Donor</th>
              <th>Donor Age</th>
              <th>Donor Eligibility Info</th>
            </tr>
          </thead>
          <tbody>
            {matches.map((m, idx) => (
              <tr key={idx}>
                <td>{m.recipient.name}</td>
                <td>{m.recipient.diagnosis}</td>
                <td>{m.recipient.severity}</td>
                <td>{m.donor.name}</td>
                <td>{m.donor.age}</td>
                <td>{m.donor.eligibility}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <p className="warning-text">
        Matching here is a demonstration of logic only. The app does not perform
        FMT or replace hospital protocols.
      </p>
    </div>
  );
}

/* ---------------- GUT REPORT PAGE (DYNAMIC SCORE) ---------------- */

function GutReport({ gutScore, setGutScore }) {
  const [note, setNote] = useState("");

  const handleScoreChange = (e) => {
    const value = Number(e.target.value);
    if (!isNaN(value)) {
      setGutScore(value);
    }
  };

  return (
    <div className="card">
      <h2>Gut Microbiome Report</h2>
      <p className="subtitle">
        Overview of stool analysis and microbiome diversity levels. Values are
        editable for demo and planning.
      </p>

      <form className="form" style={{ marginBottom: "10px" }}>
        <div className="form-grid">
          <label>
            Gut diversity score (0–100)
            <input
              type="number"
              value={gutScore}
              onChange={handleScoreChange}
              min="0"
              max="100"
            />
          </label>
          <label>
            Clinician / student note (optional)
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g., ‘Improving vs last visit’"
            />
          </label>
        </div>
      </form>

      <div className="dashboard-row">
        <div className="dashboard-box">
          <h3>Gut diversity score</h3>
          <p>{gutScore} / 100</p>
        </div>

        <div className="dashboard-box">
          <h3>Beneficial bacteria</h3>
          <p>Lactobacillus ↑ | Bifidobacterium ↑</p>
        </div>

        <div className="dashboard-box">
          <h3>Inflammation marker</h3>
          <p>Low risk</p>
        </div>
      </div>

      <h3 style={{ marginTop: "18px" }}>Bacterial composition (example)</h3>
      <table className="table">
        <thead>
          <tr>
            <th>Bacteria group</th>
            <th>Level</th>
            <th>Healthy range</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Firmicutes</td>
            <td>{gutScore > 70 ? "Moderate" : "Borderline"}</td>
            <td>40–60%</td>
          </tr>
          <tr>
            <td>Bacteroidetes</td>
            <td>{gutScore > 70 ? "Slightly low" : "Low"}</td>
            <td>30–50%</td>
          </tr>
          <tr>
            <td>Proteobacteria</td>
            <td>Low</td>
            <td>{"< 10%"}</td>
          </tr>
          <tr>
            <td>Lactobacillus / Bifidobacterium</td>
            <td>{gutScore > 80 ? "High" : "Normal"}</td>
            <td>Normal / High</td>
          </tr>
        </tbody>
      </table>

      <h3>Interpretation (simple view)</h3>
      <ul className="list">
        <li>Higher scores suggest better diversity and barrier support.</li>
        <li>
          Lower scores (e.g. {"< 60"}) would mean more aggressive lifestyle and
          dietary changes.
        </li>
        {note && (
          <li>
            <strong>Note:</strong> {note}
          </li>
        )}
      </ul>
    </div>
  );
}

/* ---------------- PROGRESS PAGE (DYNAMIC) ---------------- */

function Progress() {
  const [entry, setEntry] = useState({
    day: "",
    symptoms: "",
    sleep: "",
    water: "",
  });

  const [entries, setEntries] = useState([
    { day: "Day 1", symptoms: "Mild cramps", sleep: 6.5, water: 2.0 },
    { day: "Day 2", symptoms: "Mild", sleep: 7.0, water: 2.1 },
    { day: "Day 3", symptoms: "Improving", sleep: 7.2, water: 2.3 },
  ]);

  const handleChange = (e) => {
    setEntry({ ...entry, [e.target.name]: e.target.value });
  };

  const handleAdd = (e) => {
    e.preventDefault();
    if (!entry.day || !entry.symptoms) {
      alert("Day and symptoms are required.");
      return;
    }
    const newEntry = {
      day: entry.day,
      symptoms: entry.symptoms,
      sleep: Number(entry.sleep || 0),
      water: Number(entry.water || 0),
    };
    setEntries((prev) => [...prev, newEntry]);
    setEntry({ day: "", symptoms: "", sleep: "", water: "" });
  };

  const avgSleep =
    entries.length > 0
      ? (
        entries.reduce((sum, e) => sum + Number(e.sleep || 0), 0) /
        entries.length
      ).toFixed(1)
      : "-";

  const avgWater =
    entries.length > 0
      ? (
        entries.reduce((sum, e) => sum + Number(e.water || 0), 0) /
        entries.length
      ).toFixed(1)
      : "-";

  const latestSymptoms =
    entries.length > 0 ? entries[entries.length - 1].symptoms : "-";

  return (
    <div className="card">
      <h2>Progress Tracker</h2>
      <p className="subtitle">
        Enter daily details (day, symptoms, sleep, water). The summary reacts
        automatically.
      </p>

      <form className="form" onSubmit={handleAdd}>
        <div className="form-grid">
          <label>
            Day / Date label
            <input
              name="day"
              value={entry.day}
              onChange={handleChange}
              placeholder="e.g., Day 4 or 2025-12-07"
            />
          </label>
          <label>
            Symptoms
            <input
              name="symptoms"
              value={entry.symptoms}
              onChange={handleChange}
              placeholder="e.g., better, mild, etc."
            />
          </label>
          <label>
            Sleep (hours)
            <input
              name="sleep"
              type="number"
              step="0.1"
              value={entry.sleep}
              onChange={handleChange}
              placeholder="e.g., 7.0"
            />
          </label>
          <label>
            Water intake (L)
            <input
              name="water"
              type="number"
              step="0.1"
              value={entry.water}
              onChange={handleChange}
              placeholder="e.g., 2.3"
            />
          </label>
        </div>
        <button className="primary-btn" type="submit">
          Add to Progress
        </button>
      </form>

      <div className="dashboard-row" style={{ marginTop: "18px" }}>
        <div className="dashboard-box">
          <h3>Latest symptom status</h3>
          <p>{latestSymptoms}</p>
        </div>
        <div className="dashboard-box">
          <h3>Average sleep</h3>
          <p>{avgSleep} hrs</p>
        </div>
        <div className="dashboard-box">
          <h3>Average water intake</h3>
          <p>{avgWater} L</p>
        </div>
      </div>

      <h3 style={{ marginTop: "18px" }}>Progress log</h3>
      <table className="table">
        <thead>
          <tr>
            <th>Day</th>
            <th>Symptoms</th>
            <th>Sleep (hrs)</th>
            <th>Water (L)</th>
          </tr>
        </thead>
        <tbody>
          {entries.map((e, idx) => (
            <tr key={idx}>
              <td>{e.day}</td>
              <td>{e.symptoms}</td>
              <td>{e.sleep}</td>
              <td>{e.water}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <p className="info-text">
        These values are stored only in this browser session for demo purposes.
        In a full system, they could come from patient self-reports or hospital
        records.
      </p>
    </div>
  );
}

/* ---------------- ABOUT PAGE ---------------- */

function About() {
  return (
    <div className="card">
      <h2>About FecalBiome Planner</h2>
      <p className="subtitle">
        A digital-first approach to planning microbiome-based care — focusing on
        structure, safety and education.
      </p>

      <h3>What this app does</h3>
      <ul className="list">
        <li>Daily checker + progress logging for gut-related symptoms.</li>
        <li>Stores donor details with simple eligibility rules.</li>
        <li>Captures recipient diagnosis, severity and planned dates.</li>
        <li>
          Demonstrates how basic matching could work as a decision-support tool.
        </li>
        <li>
          Provides lifestyle and dietary recommendations that support gut
          health.
        </li>
      </ul>

      <h3 style={{ marginTop: "16px" }}>Gut-friendly food recommendations</h3>
      <ul className="list">
        <li>
          <strong>Increase:</strong> curd / yogurt, buttermilk, idli/dosa
          (fermented), fruits (banana, apple), vegetables, whole grains, pulses.
        </li>
        <li>
          <strong>Include regularly:</strong> homemade fermented foods, fibre
          from salads, sprouts and millets.
        </li>
        <li>
          <strong>Limit:</strong> deep-fried snacks, very spicy fast food, soft
          drinks, packaged sweets, ultra-processed foods.
        </li>
      </ul>

      <h3 style={{ marginTop: "16px" }}>Lifestyle suggestions</h3>
      <ul className="list">
        <li>Walk at least 20–30 minutes on most days of the week.</li>
        <li>Maintain 7–8 hours of regular sleep as far as possible.</li>
        <li>
          Try simple stress reduction: deep breathing, short breaks, journaling
          or stretching.
        </li>
        <li>
          Stay hydrated (2–3 litres of water per day, unless a doctor advises
          otherwise).</li>
      </ul>

      <p className="warning-text">
        This app is an educational and planning tool. It does not replace
        doctors, hospitals or formal clinical guidelines.
      </p>
    </div>
  );
}

export default App;