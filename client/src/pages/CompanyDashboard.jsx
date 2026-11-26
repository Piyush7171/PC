import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../api/axios";
import PageWrapper from "../components/PageWrapper";

const blank = { title: "", description: "", location: "", type: "Full-time", salary: "", skills: "", duration: "" };

export default function CompanyDashboard() {
  const [jobs, setJobs] = useState([]);
  const [internships, setInternships] = useState([]);
  const [activeTab, setActiveTab] = useState("jobs");
  const [form, setForm] = useState(blank);
  const [editId, setEditId] = useState(null);

  const loadJobs = () => api.get("/jobs/mine").then(({ data }) => setJobs(data));
  const loadInternships = () => {
    api.get("/jobs/mine").then(({ data }) => {
      setInternships(data.filter(j => j.type === "Internship"));
    });
  };

  useEffect(() => {
    loadJobs();
    loadInternships();
  }, []);

  const currentList = activeTab === "internships" ? internships : jobs;

  const submit = async (e) => {
    e.preventDefault();
    const payload = { ...form, skills: form.skills.split(",").map((s) => s.trim()).filter(Boolean) };
    if (editId) {
      await api.put(`/jobs/${editId}`, payload);
      toast.success("Posted updated");
      if (activeTab === "internships") loadInternships();
      else loadJobs();
    } else {
      await api.post("/jobs", payload);
      toast.success("Posted successfully");
      if (activeTab === "internships") loadInternships();
      else loadJobs();
    }
    setForm(blank);
    setEditId(null);
  };

  const edit = (job) => {
    setEditId(job._id);
    setForm({ ...job, skills: job.skills.join(", ") });
  };
  const del = async (id) => {
    await api.delete(`/jobs/${id}`);
    toast.success("Deleted");
    if (activeTab === "internships") loadInternships();
    else loadJobs();
  };

  const filterByType = (type) => {
    const tab = type === "Internship" ? "internships" : "jobs";
    setActiveTab(tab);
    setForm({ ...blank, type });
    setEditId(null);
  };

  return (
    <PageWrapper>
      <h1 style={{ marginBottom: 18 }}>Company Dashboard</h1>

      {/* Tabs */}
      <div style={{ display: "flex", gap: 8, marginBottom: 16, flexWrap: "wrap" }}>
        <button
          className={activeTab === "jobs" ? "btn" : "btn secondary"}
          onClick={() => filterByType("Full-time")}
          style={{ textTransform: "capitalize" }}
        >
          Job Postings
        </button>
        <button
          className={activeTab === "internships" ? "btn" : "btn secondary"}
          onClick={() => filterByType("Internship")}
          style={{ textTransform: "capitalize" }}
        >
          Internships
        </button>
      </div>

      <form onSubmit={submit} className="card" style={{ marginBottom: 24 }}>
        <h3>{editId ? "Edit post" : activeTab === "internships" ? "Post a new internship" : "Post a new job"}</h3>
        <input
          placeholder="Job/Internship title"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          required
        />
        <textarea
          rows={3}
          placeholder="Description"
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          required
        />
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <input
            placeholder="Location"
            value={form.location}
            onChange={(e) => setForm({ ...form, location: e.target.value })}
          />
          <select value={form.type} onChange={(e) => {
            setForm({ ...form, type: e.target.value });
          }}>
            <option>Full-time</option>
            <option>Part-time</option>
            <option>Contract</option>
            <option>Internship</option>
          </select>
          {form.type === "Internship" && (
            <input
              placeholder="Duration (e.g. 3 months, Jan-Jun 2026)"
              value={form.duration}
              onChange={(e) => setForm({ ...form, duration: e.target.value })}
            />
          )}
        </div>
        <input
          placeholder="Salary (e.g. $70k-$90k)"
          value={form.salary}
          onChange={(e) => setForm({ ...form, salary: e.target.value })}
        />
        <input
          placeholder="Skills (comma separated)"
          value={form.skills}
          onChange={(e) => setForm({ ...form, skills: e.target.value })}
        />
        <button className="btn">{editId ? "Update post" : "Post listing"}</button>
        {editId && (
          <button
            type="button"
            className="btn secondary"
            onClick={() => {
              setForm(blank);
              setEditId(null);
            }}
          >
            Cancel
          </button>
        )}
      </form>

      <h2 style={{ marginBottom: 12 }}>
        {activeTab === "internships" ? "Your Internship Listings" : "Your Job Postings"}
      </h2>
      <div className="grid">
        {currentList.map((item) => (
          <div key={item._id} className="card">
            <h3>{item.title}</h3>
            <p style={{ color: "var(--muted)" }}>
              {item.location} · {item.type}
            </p>
            <div style={{ marginTop: 12, display: "flex", gap: 8, flexWrap: "wrap" }}>
              <Link className="btn" to={`/company/jobs/${item._id}/applicants`}>
                Applicants
              </Link>
              <button className="btn secondary" onClick={() => edit(item)}>
                Edit
              </button>
              <button className="btn danger" onClick={() => del(item._id)}>
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </PageWrapper>
  );
}