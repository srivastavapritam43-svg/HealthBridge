
import React, { useEffect } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  CircleMarker,
  useMap,
} from "react-leaflet";

import "leaflet/dist/leaflet.css";

function MapUpdater({ center }) {
  const map = useMap();

  useEffect(() => {
    if (center) {
      map.setView(center, 13);
    }
  }, [center, map]);

  return null;
}

function FacilityMap({ facilities = [], center }) {
  const validFacilities = facilities.filter(
    (facility) =>
      Number.isFinite(Number(facility.latitude)) &&
      Number.isFinite(Number(facility.longitude))
  );

  const mapCenter = center
    ? [center.latitude, center.longitude]
    : validFacilities.length > 0
    ? [
        Number(validFacilities[0].latitude),
        Number(validFacilities[0].longitude),
      ]
    : [22.5726, 88.3639];

  return (
    <div style={{ margin: "25px 0" }}>
      <h2>Nearby Healthcare Map</h2>

      <div
        style={{
          height: "420px",
          width: "100%",
          borderRadius: "14px",
          overflow: "hidden",
          border: "1px solid #dce5eb",
        }}
      >
        <MapContainer
          center={mapCenter}
          zoom={13}
          style={{ height: "100%", width: "100%" }}
          scrollWheelZoom={true}
        >
          <MapUpdater center={mapCenter} />

          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {center && (
            <CircleMarker
              center={mapCenter}
              radius={10}
              pathOptions={{
                color: "#2563eb",
                fillColor: "#3b82f6",
                fillOpacity: 0.9,
              }}
            >
              <Popup>
                <strong>Your searched location</strong>
              </Popup>
            </CircleMarker>
          )}

          {validFacilities.map((facility) => (
            <Marker
              key={facility.id}
              position={[
                Number(facility.latitude),
                Number(facility.longitude),
              ]}
            >
              <Popup>
                <strong>{facility.name}</strong>
                <br />
                {facility.facility_type}
                <br />
                {facility.distance_km != null
                  ? `${facility.distance_km} km away`
                  : "Distance unavailable"}
                <br />
                {facility.address || "Address unavailable"}
                <br />
                <small>Unverified external listing</small>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>

      <p style={{ fontSize: "13px", color: "#64748b" }}>
        Blue circle: searched location. Markers: healthcare facilities.
        Map data © OpenStreetMap contributors.
      </p>

      {validFacilities.length === 0 && (
        <p>No facilities with map coordinates are available.</p>
      )}
    </div>
  );
}

export default FacilityMap;
