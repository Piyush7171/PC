import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import api from "../api/axios";
import PageWrapper from "../components/PageWrapper";

export default function Internships() {
  const [jobs, setJobs] = useState([]);
  const [params] = useSearchParams();
  const [search, setSearch] = useState(params.get("search") || "");
  const [location, setLocation] = useState(params.get("location") || "");

  const load = async () => {
    const { data } = await api.get("/jobs", { params: { search, location, type: "Internship" } });
    setJobs(data);
  };
  useEffect(() => { load(); }, []);

  return (
    <PageWrapper>
      <h1 style={{ marginBottom: 18 }}>Internships</h1>
      <p style={{ color: "var(--muted)", marginBottom: 18 }}>
        Kick-start your career — browse internships and apply with your resume, just like a job.
      </p>
      <div style={{ display: "flex", gap: 10, marginBottom: 20, flexWrap: "wrap" }}>
        <input placeholder="Search title..." value={search} onChange={(e) => setSearch(e.target.value)} style={{ margin: 0 }} />
        <input placeholder="Location..." value={location} onChange={(e) => setLocation(e.target.value)} style={{ margin: 0, maxWidth: 200 }} />
        <button className="btn" onClick={load}>Search</button>
      </div>
      <div className="grid">
        {jobs.map((job, i) => (
          <motion.div key={job._id} className="card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
            <h3>{job.title}</h3>
            <p style={{ color: "var(--muted)", margin: "6px 0" }}>
              {job.company?.companyName || job.company?.name} · {job.location}
              {job.duration && <span style={{ margin: "0 4px", color: "var(--muted)" }}>• {job.duration}</span>}
            </p>
            <span className="badge approved">{job.type}</span>
            <div style={{ marginTop: 14 }}>
              <Link to={`/jobs/${job._id}`} className="btn secondary">View &amp; apply</Link>
            </div>
          </motion.div>
        ))}
        {jobs.length === 0 && <p style={{ color: "var(--muted)" }}>No internships found.</p>}
      </div>
    </PageWrapper>
  );
}