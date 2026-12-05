
import React, { useEffect } from "react";

import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  CircleMarker,
  useMap,
} from "react-leaflet";

import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Fix Leaflet marker images for Vite deployment
import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

// Update map position when searched location changes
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

  // Validate facility coordinates
  const validFacilities = facilities.filter((facility) => {
    const latitude = Number(facility.latitude);
    const longitude = Number(facility.longitude);

    return (
      facility.latitude !== null &&
      facility.latitude !== undefined &&
      facility.longitude !== null &&
      facility.longitude !== undefined &&
      Number.isFinite(latitude) &&
      Number.isFinite(longitude) &&
      latitude >= -90 &&
      latitude <= 90 &&
      longitude >= -180 &&
      longitude <= 180
    );
  });

  // Validate searched location coordinates
  const hasValidCenter =
    center &&
    center.latitude !== null &&
    center.latitude !== undefined &&
    center.longitude !== null &&
    center.longitude !== undefined &&
    Number.isFinite(Number(center.latitude)) &&
    Number.isFinite(Number(center.longitude)) &&
    Number(center.latitude) >= -90 &&
    Number(center.latitude) <= 90 &&
    Number(center.longitude) >= -180 &&
    Number(center.longitude) <= 180;

  // Determine map center
  const mapCenter = hasValidCenter
    ? [
        Number(center.latitude),
        Number(center.longitude),
      ]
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
          style={{
            height: "100%",
            width: "100%",
          }}
          scrollWheelZoom={true}
        >

          <MapUpdater center={mapCenter} />

          {/* OpenStreetMap tiles */}
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {/* Searched location blue circle */}
          {hasValidCenter && (
            <CircleMarker
              center={mapCenter}
              radius={10}
              pathOptions={{
                color: "#2563eb",
                fillColor: "#3b82f6",
                fillOpacity: 0.9,
                weight: 3,
              }}
            >
              <Popup>
                <strong>Your searched location</strong>
              </Popup>
            </CircleMarker>
          )}

          {/* Healthcare facility markers */}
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

                <small>
                  Unverified external listing
                </small>
              </Popup>
            </Marker>
          ))}

        </MapContainer>
      </div>

      {/* Map legend */}
      <div
        style={{
          display: "flex",
          gap: "18px",
          flexWrap: "wrap",
          marginTop: "14px",
          fontSize: "13px",
          color: "#64748b",
        }}
      >
        <span>
          <span style={{ color: "#2563eb" }}>●</span>
          {" "}Searched Location
        </span>

        <span>
          <span style={{ color: "#087f79" }}>📍</span>
          {" "}Healthcare Facilities
        </span>
      </div>

      <p
        style={{
          fontSize: "12px",
          color: "#64748b",
          marginTop: "10px",
        }}
      >
        Map data © OpenStreetMap contributors.
      </p>

      {validFacilities.length === 0 && (
        <p>
          No facilities with map coordinates are available.
        </p>
      )}

    </div>
  );
}

export default FacilityMap;
