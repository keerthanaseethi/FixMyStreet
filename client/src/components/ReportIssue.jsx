
import { useState } from "react";
import API from "../services/api";
import LocationPicker from "./LocationPicker";
import CitizenSidebar from "./CitizenSidebar";
import "./ReportIssue.css";

function ReportIssue() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [message, setMessage] = useState({
    type: "",
    text: "",
  });

  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "Roads",
    address: "",
    latitude: "",
    longitude: "",
  });

  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);

  const CATEGORIES = [
    "Roads",
    "Sanitation",
    "Water Supply",
    "Drainage",
    "Streetlights",
  ];

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleLocationSelect = ({ latitude, longitude }) => {
    setFormData((previous) => ({
      ...previous,
      latitude: Number(latitude).toFixed(6),
      longitude: Number(longitude).toFixed(6),
    }));
  };

  const handleImageChange = (e) => {
    const selectedFile = e.target.files?.[0];

    if (!selectedFile) return;

    if (!selectedFile.type.startsWith("image/")) {
      setMessage({
        type: "error",
        text: "Please select a valid image file.",
      });
      e.target.value = "";
      return;
    }

    if (selectedFile.size > 5 * 1024 * 1024) {
      setMessage({
        type: "error",
        text: "Image size must not exceed 5 MB.",
      });
      e.target.value = "";
      return;
    }

    setImage(selectedFile);
    setImagePreview(URL.createObjectURL(selectedFile));

    setMessage({ type: "", text: "" });
  };

  const removeImage = () => {
    setImage(null);

    if (imagePreview) {
      URL.revokeObjectURL(imagePreview);
    }

    setImagePreview(null);

    const fileInput = document.getElementById("issue-image");

    if (fileInput) {
      fileInput.value = "";
    }
  };

  const resetForm = () => {
    setFormData({
      title: "",
      description: "",
      category: "Roads",
      address: "",
      latitude: "",
      longitude: "",
    });

    removeImage();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage({ type: "", text: "" });

    const token = localStorage.getItem("token");

    if (!token) {
      setMessage({
        type: "error",
        text: "Please log in before reporting an issue.",
      });
      return;
    }

    if (
      !formData.title.trim() ||
      !formData.description.trim() ||
      !formData.address.trim() ||
      !formData.latitude ||
      !formData.longitude
    ) {
      setMessage({
        type: "error",
        text: "Please complete all required fields and select a location on the map.",
      });
      return;
    }

    const latitude = Number(formData.latitude);
    const longitude = Number(formData.longitude);

    if (
      !Number.isFinite(latitude) ||
      !Number.isFinite(longitude) ||
      latitude < -90 ||
      latitude > 90 ||
      longitude < -180 ||
      longitude > 180
    ) {
      setMessage({
        type: "error",
        text: "Please select a valid location on the map.",
      });
      return;
    }

    try {
      setLoading(true);

      const data = new FormData();

      data.append("title", formData.title.trim());
      data.append("description", formData.description.trim());
      data.append("category", formData.category);
      data.append("address", formData.address.trim());
      data.append("latitude", latitude);
      data.append("longitude", longitude);

      if (image) {
        data.append("image", image);
      }

      const response = await API.post("/issues", data, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const createdIssue = response.data.issue;

      setMessage({
        type: "success",
        text: `Your issue has been reported successfully! Issue ID: ${
          createdIssue?._id || "Created"
        }`,
      });

      resetForm();
    } catch (error) {
      setMessage({
        type: "error",
        text:
          error.response?.data?.message ||
          "Unable to submit your report. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="report-page-layout">
      <button
        type="button"
        className="sidebar-toggle"
        onClick={() => setSidebarOpen((prev) => !prev)}
        aria-label={sidebarOpen ? "Close navigation menu" : "Open navigation menu"}
        aria-expanded={sidebarOpen}
      >
        <span className="toggle-bar" />
        <span className="toggle-bar" />
        <span className="toggle-bar" />
      </button>

      <CitizenSidebar
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        currentRoute="/report-issue"
      />

      <div className="report-container">
        <main className="report-main">
          <div className="report-container-inner">
            <header className="report-header">
              <h1>Report a Public Issue</h1>
              <p>
                Help improve your community by reporting infrastructure
                problems in your area.
              </p>
            </header>

            {message.text && (
              <div
                className={`report-message ${message.type}`}
                role="alert"
              >
                {message.text}
              </div>
            )}

            <form
              onSubmit={handleSubmit}
              className="report-form"
              noValidate
            >
              <div className="form-group">
                <label htmlFor="title">
                  Issue Title <span>*</span>
                </label>

                <input
                  id="title"
                  type="text"
                  name="title"
                  placeholder="Example: Large pothole near main road"
                  value={formData.title}
                  onChange={handleChange}
                  minLength={5}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="category">
                  Issue Category <span>*</span>
                </label>

                <select
                  id="category"
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  required
                >
                  {CATEGORIES.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="description">
                  Issue Description <span>*</span>
                </label>

                <textarea
                  id="description"
                  name="description"
                  placeholder="Describe the problem, its condition and how it affects people..."
                  value={formData.description}
                  onChange={handleChange}
                  rows={5}
                  minLength={10}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="address">
                  Address / Nearby Landmark <span>*</span>
                </label>

                <input
                  id="address"
                  type="text"
                  name="address"
                  placeholder="Enter street name or nearby landmark"
                  value={formData.address}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>
                  Select Issue Location on Map <span>*</span>
                </label>

                <p className="field-help">
                  Click on the map to mark the exact location of the issue.
                </p>

                <LocationPicker
                  onLocationSelect={handleLocationSelect}
                />
              </div>

              <div className="coordinates-group">
                <div className="form-group">
                  <label htmlFor="latitude">Latitude</label>

                  <input
                    id="latitude"
                    type="text"
                    value={formData.latitude}
                    readOnly
                    placeholder="Select location on map"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="longitude">Longitude</label>

                  <input
                    id="longitude"
                    type="text"
                    value={formData.longitude}
                    readOnly
                    placeholder="Select location on map"
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="issue-image">
                  Upload Issue Image
                </label>

                <p className="field-help">
                  Upload a photograph showing the problem. Maximum size: 5 MB.
                </p>

                <input
                  id="issue-image"
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                />

                {imagePreview && (
                  <div className="image-preview-container">
                    <img
                      src={imagePreview}
                      alt="Selected issue preview"
                      className="image-preview"
                    />

                    <button
                      type="button"
                      onClick={removeImage}
                      className="remove-image-button"
                    >
                      Remove Image
                    </button>
                  </div>
                )}
              </div>

              <button
                type="submit"
                className="submit-report-button"
                disabled={loading}
              >
                {loading ? "Submitting Report..." : "Submit Report"}
              </button>
            </form>
          </div>
        </main>
      </div>
    </div>
  );
}

export default ReportIssue;
