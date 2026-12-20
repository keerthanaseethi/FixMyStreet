import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { MapContainer, TileLayer, CircleMarker, Popup } from "react-leaflet";
import API from "../services/api";

const STATUS_COLORS = {
  Reported: "#2563eb",
  "Under Review": "#d97706",
  Assigned: "#4f46e5",
  "In Progress": "#0891b2",
  Resolved: "#16a34a",
  Rejected: "#dc2626",
  Withdrawn: "#6b7280",
  Disputed: "#ea580c",
  Closed: "#334155",
};
const CATEGORIES = ["", "Roads", "Sanitation", "Water Supply", "Drainage", "Streetlights"];
const STATUSES = ["", "Reported", "Under Review", "Assigned", "In Progress", "Resolved", "Rejected", "Disputed", "Closed"];

function isValidCoord(lat, lng) {
  return Number.isFinite(lat) && Number.isFinite(lng) && lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180;
}

function IssuesMap({ detailsBasePath = "/admin/issues", title = "Issues Map", endpoint = "/issues", extraParams = {} }) {
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [category, setCategory] = useState("");
  const [status, setStatus] = useState("");

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        setLoading(true);
        const res = await API.get(endpoint, { params: { limit: 200, category: category || undefined, status: status || undefined, ...extraParams } });
        if (mounted) setIssues(res.data.issues || []);
      } catch (err) {
        if (mounted) setError(err.response?.data?.message || "Failed to load map issues.");
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, [category, status, endpoint, extraParams]);

  const mappable = useMemo(() => issues.filter((i) => isValidCoord(Number(i.location?.latitude), Number(i.location?.longitude))), [issues]);

  return (
    <div className="admin-panel">
      <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap", marginBottom: 12 }}>
        <div>
          <h2 style={{ marginBottom: 4 }}>{title}</h2>
          <p style={{ margin: 0, color: "#64748b", fontSize: ".9rem" }}>Showing {mappable.length} mapped issue(s). Issues with missing/invalid coordinates are hidden.</p>
        </div>
        <div className="admin-toolbar" style={{ marginBottom: 0 }}>
          <select value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="">All categories</option>
            {CATEGORIES.filter(Boolean).map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">All statuses</option>
            {STATUSES.filter(Boolean).map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
      </div>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 10, fontSize: ".78rem" }}>
        {Object.entries(STATUS_COLORS).filter(([k]) => k !== "Withdrawn").map(([k, v]) => (
          <span key={k} style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><span style={{ width: 10, height: 10, borderRadius: 999, background: v, display: "inline-block" }} />{k}</span>
        ))}
      </div>
      {error && <div className="admin-message error">{error}</div>}
      {loading ? <div className="admin-loading">Loading map...</div> : (
        <MapContainer center={[13.55, 78.5]} zoom={12} style={{ height: "420px", width: "100%", borderRadius: 10 }}>
          <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
          {mappable.map((issue) => {
            const lat = Number(issue.location.latitude);
            const lng = Number(issue.location.longitude);
            const color = STATUS_COLORS[issue.status] || "#2563eb";
            return (
              <CircleMarker key={issue._id} center={[lat, lng]} radius={9} pathOptions={{ color, fillColor: color, fillOpacity: 0.85 }}>
                <Popup>
                  <div style={{ minWidth: 180 }}>
                    <strong>{issue.title}</strong>
                    <div style={{ fontSize: 12, margin: "4px 0" }}>{issue.category} � {issue.status}</div>
                    <div style={{ fontSize: 12, marginBottom: 6 }}>{issue.location?.address || "No address"}</div>
                    <Link to={`${detailsBasePath}/${issue._id}`}>View details</Link>
                  </div>
                </Popup>
              </CircleMarker>
            );
          })}
        </MapContainer>
      )}
    </div>
  );
}

export default IssuesMap;