
import { useState } from "react";
import { MapContainer, TileLayer, Marker, useMapEvents } from "react-leaflet";
import L from "leaflet";

// Fix default marker icons in Vite
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

const defaultIcon = L.icon({
  iconUrl: markerIcon,
  iconRetinaUrl: markerIcon2x,
  shadowUrl: markerShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

function MapClickHandler({ onLocationSelect }) {
  useMapEvents({
    click(event) {
      onLocationSelect({
        latitude: event.latlng.lat,
        longitude: event.latlng.lng,
      });
    },
  });

  return null;
}

function LocationPicker({ onLocationSelect }) {
  const [position, setPosition] = useState(null);

  const handleLocationSelect = (location) => {
    setPosition([location.latitude, location.longitude]);
    onLocationSelect(location);
  };

  return (
    <div>
      <p>Click on the map to select the issue location.</p>

      <MapContainer
        center={[13.5500, 78.5000]}
        zoom={13}
        style={{ height: "400px", width: "100%" }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <MapClickHandler onLocationSelect={handleLocationSelect} />

        {position && <Marker position={position} icon={defaultIcon} />}
      </MapContainer>

      {position && (
        <p>
          Selected location: {position[0].toFixed(6)},{" "}
          {position[1].toFixed(6)}
        </p>
      )}
    </div>
  );
}

export default LocationPicker;
