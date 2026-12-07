import React, { useEffect, useRef } from 'react';
import L from 'leaflet';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

function createHistoricalIcon(totalImpact = 3) {
  return L.divIcon({
    className: 'hec-marker-icon',
    html: `
      <div style="
        width: 24px;
        height: 24px;
        border-radius: 50%;
        background: #15803d;
        border: 2px solid #ffffff;
        box-shadow: 0 2px 6px rgba(15, 31, 23, 0.35);
        display: flex;
        align-items: center;
        justify-content: center;
        color: #ffffff;
        font-size: 10px;
        font-weight: 700;
        font-family: monospace;
      ">
        ${totalImpact}
      </div>
    `,
    iconSize: [24, 24],
    iconAnchor: [12, 12],
    popupAnchor: [0, -12]
  });
}

function createCommunityIcon(status = 'Under Review') {
  let bg = '#d97706';
  let label = '!';

  if (status === 'Verified') {
    bg = '#0284c7';
    label = '✓';
  } else if (status === 'Closed') {
    bg = '#475569';
    label = '•';
  }

  return L.divIcon({
    className: 'hec-marker-icon',
    html: `
      <div style="
        position: relative;
        width: 26px;
        height: 26px;
        border-radius: 7px;
        background: ${bg};
        border: 2px solid #ffffff;
        box-shadow: 0 2px 8px rgba(15, 31, 23, 0.35);
        display: flex;
        align-items: center;
        justify-content: center;
        color: #ffffff;
        font-size: 12px;
        font-weight: 800;
      ">
        ${label}
        ${status === 'Under Review' ? `<span style="position: absolute; top: -3px; right: -3px; width: 8px; height: 8px; border-radius: 50%; background: #dc2626; border: 1.5px solid #fff;"></span>` : ''}
      </div>
    `,
    iconSize: [26, 26],
    iconAnchor: [13, 13],
    popupAnchor: [0, -13]
  });
}

function createPickerIcon() {
  return L.divIcon({
    className: 'hec-marker-icon',
    html: `
      <div style="width: 30px; height: 30px; display: flex; align-items: center; justify-content: center;">
        <div style="
          width: 18px;
          height: 18px;
          border-radius: 50%;
          background: #dc2626;
          border: 3px solid #ffffff;
          box-shadow: 0 2px 10px rgba(220, 38, 38, 0.6);
        "></div>
      </div>
    `,
    iconSize: [30, 30],
    iconAnchor: [15, 15]
  });
}

export default function AssamMap({
  historicalRecords = [],
  communityReports = [],
  showHistorical = true,
  showCommunity = true,
  pickerMode = false,
  selectedLocation = null,
  onLocationSelect = null,
  height = '540px',
  onSelectIncident = null
}) {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markersLayerRef = useRef(null);
  const pickerMarkerRef = useRef(null);

  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (mapContainerRef.current._leaflet_id) {
      delete mapContainerRef.current._leaflet_id;
    }

    const map = L.map(mapContainerRef.current, {
      center: [26.35, 92.85],
      zoom: 7.5,
      minZoom: 6,
      maxZoom: 16,
      zoomControl: false
    });

    L.control.zoom({ position: 'topright' }).addTo(map);

    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19
    }).addTo(map);

    const assamBounds = [
      [24.08, 89.65],
      [28.18, 96.05]
    ];
    L.rectangle(assamBounds, {
      color: '#15803d',
      weight: 1,
      fillColor: '#15803d',
      fillOpacity: 0.02,
      dashArray: '4, 8'
    }).addTo(map);

    const markersLayer = L.layerGroup().addTo(map);
    markersLayerRef.current = markersLayer;
    mapInstanceRef.current = map;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
      markersLayerRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || !pickerMode) return;

    const handleClick = (e) => {
      const { lat, lng } = e.latlng;
      if (onLocationSelect) {
        onLocationSelect({ lat: parseFloat(lat.toFixed(6)), lng: parseFloat(lng.toFixed(6)) });
      }
    };

    map.on('click', handleClick);
    return () => {
      map.off('click', handleClick);
    };
  }, [pickerMode, onLocationSelect]);

  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || !pickerMode) return;

    if (selectedLocation && selectedLocation.lat && selectedLocation.lng) {
      if (!pickerMarkerRef.current) {
        pickerMarkerRef.current = L.marker([selectedLocation.lat, selectedLocation.lng], {
          icon: createPickerIcon()
        }).addTo(map);
      } else {
        pickerMarkerRef.current.setLatLng([selectedLocation.lat, selectedLocation.lng]);
      }
      map.panTo([selectedLocation.lat, selectedLocation.lng]);
    } else if (pickerMarkerRef.current) {
      map.removeLayer(pickerMarkerRef.current);
      pickerMarkerRef.current = null;
    }
  }, [selectedLocation, pickerMode]);

  useEffect(() => {
    if (!mapInstanceRef.current || !markersLayerRef.current) return;
    const markersLayer = markersLayerRef.current;
    markersLayer.clearLayers();

    if (showHistorical && historicalRecords.length > 0) {
      historicalRecords.forEach((rec) => {
        if (!rec.latitude || !rec.longitude) return;

        const icon = createHistoricalIcon(rec.total || 1);
        const marker = L.marker([rec.latitude, rec.longitude], { icon });

        const popupContent = `
          <div style="font-family: var(--font-sans); min-width: 220px; font-size: 12px; line-height: 1.45; color: #0f1f17;">
            <div style="display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid #e2e8e4; padding-bottom: 5px; margin-bottom: 6px;">
              <span style="font-weight: 700; color: #15803d; text-transform: uppercase; font-size: 10px;">Historical Sample</span>
              <span style="background: #dcfce7; color: #166534; padding: 1px 6px; border-radius: 4px; font-size: 10px; font-weight: 600;">
                ${rec.inc_mon || ''} ${rec.inc_year || ''}
              </span>
            </div>
            <div style="font-size: 13px; font-weight: 700; color: #0f1f17; margin-bottom: 5px;">
              ${rec.village_name || 'Locality'}, ${rec.district}
            </div>
            <div style="background: #f8faf9; padding: 7px; border-radius: 6px; margin-bottom: 6px; border: 1px solid #e2e8e4;">
              <div style="display: flex; justify-content: space-between; color: #334139; font-size: 11px;">
                <span>Human Deaths: <b style="color: ${rec.human_death ? '#b91c1c' : '#0f1f17'};">${rec.human_death || 0}</b></span>
                <span>Injuries: <b>${rec.human_injury || 0}</b></span>
              </div>
              <div style="display: flex; justify-content: space-between; color: #334139; font-size: 11px; margin-top: 3px;">
                <span>Crop Damage: <b>${rec.crop_damage ? 'Yes' : 'No'}</b></span>
                <span>Property: <b>${rec.property_damage ? 'Yes' : 'No'}</b></span>
              </div>
              <div style="color: #334139; font-size: 11px; margin-top: 3px;">
                Elephant Impact: <b>${rec.animal_death || 0} death, ${rec.animal_injury || 0} injured</b>
              </div>
            </div>
            <div style="font-size: 10px; color: #64746b;">
              Source: ${rec.data_source || 'Historical record'}<br/>
              <em>Past location only; does not indicate an active hazard.</em>
            </div>
          </div>
        `;

        marker.bindPopup(popupContent);
        if (onSelectIncident) {
          marker.on('click', () => onSelectIncident(rec));
        }
        marker.addTo(markersLayer);
      });
    }

    if (showCommunity && communityReports.length > 0) {
      communityReports.forEach((rep) => {
        if (!rep.latitude || !rep.longitude) return;

        const icon = createCommunityIcon(rep.status);
        const marker = L.marker([rep.latitude, rep.longitude], { icon });

        const statusColor = rep.status === 'Verified' ? '#0369a1' : rep.status === 'Under Review' ? '#b45309' : '#475569';
        const statusBg = rep.status === 'Verified' ? '#f0f9ff' : rep.status === 'Under Review' ? '#fffbeb' : '#f1f5f9';

        const popupContent = `
          <div style="font-family: var(--font-sans); min-width: 225px; font-size: 12px; line-height: 1.45; color: #0f1f17;">
            <div style="display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid #e2e8e4; padding-bottom: 5px; margin-bottom: 6px;">
              <span style="font-weight: 700; color: ${statusColor}; text-transform: uppercase; font-size: 10px;">Community Report</span>
              <span style="background: ${statusBg}; color: ${statusColor}; padding: 1px 6px; border-radius: 4px; font-size: 10px; font-weight: 700;">
                ${rep.status}
              </span>
            </div>
            <div style="font-size: 13px; font-weight: 700; color: #0f1f17;">
              ${rep.incident_type}: ${rep.village_name}, ${rep.district}
            </div>
            <div style="font-size: 11px; color: #64746b; margin: 3px 0 6px 0;">
              Date: <b>${rep.incident_date}</b> (${rep.approximate_time || 'Unspecified'})
              ${rep.elephant_count ? ` · Elephants: <b>~${rep.elephant_count}</b>` : ''}
            </div>
            <div style="background: #f8faf9; padding: 7px; border-radius: 6px; font-size: 11px; color: #334139; margin-bottom: 6px; border-left: 3px solid ${statusColor};">
              "${rep.description || 'No description provided'}"
            </div>
            ${rep.reviewed_by ? `
              <div style="font-size: 10px; color: #0369a1; margin-bottom: 4px;">
                Reviewed by: <b>${rep.reviewed_by}</b>
              </div>
            ` : ''}
            <div style="font-size: 10px; color: #64746b;">
              Reported by: ${rep.reporter_name || 'Community Member'}
            </div>
          </div>
        `;

        marker.bindPopup(popupContent);
        if (onSelectIncident) {
          marker.on('click', () => onSelectIncident(rep));
        }
        marker.addTo(markersLayer);
      });
    }
  }, [historicalRecords, communityReports, showHistorical, showCommunity, onSelectIncident]);

  return (
    <div style={{ position: 'relative', width: '100%', height: height, borderRadius: '10px', overflow: 'hidden' }}>
      <div ref={mapContainerRef} style={{ width: '100%', height: '100%' }} />

      <div className="map-legend-overlay">
        <div style={{ fontWeight: 700, textTransform: 'uppercase', color: '#0f1f17', fontSize: '0.68rem', marginBottom: '4px', letterSpacing: '0.04em' }}>
          Map Legend
        </div>
        <div className="legend-item">
          <span className="legend-marker-dot historical" />
          <span>Historical Record (2010–2024 Sample)</span>
        </div>
        <div className="legend-item">
          <span className="legend-marker-dot community-review" />
          <span>Community Report (Under Review)</span>
        </div>
        <div className="legend-item">
          <span className="legend-marker-dot community-verified" />
          <span>Community Report (Verified)</span>
        </div>
        <div style={{ fontSize: '0.66rem', color: '#64746b', marginTop: '6px', borderTop: '1px solid #e2e8e4', paddingTop: '5px' }}>
          Past coordinates do not mark active danger zones.
        </div>
      </div>
    </div>
  );
}
