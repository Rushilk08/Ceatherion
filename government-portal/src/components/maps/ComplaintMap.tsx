import React from 'react';
import { CircleMarker, MapContainer, Popup, TileLayer } from 'react-leaflet';
import { Complaint } from '../../types';
import { PriorityBadge, StatusBadge } from '../common/StatusBadge';
import { computeEffectiveStatus } from '../../utils/complaintUtils';

interface ComplaintMapProps {
  complaints: Complaint[];
  heightClass?: string;
  heatmapMode?: boolean;
  onSelectComplaint?: (complaintId: string) => void;
}

const PRIORITY_COLORS: Record<Complaint['aiPriority'], string> = {
  High: '#D74747',
  Low: '#32866B',
};

class MapErrorBoundary extends React.Component<
  { children: React.ReactNode; fallbackTitle?: string },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode; fallbackTitle?: string }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-full min-h-[240px] items-center justify-center rounded-lg border border-slate-200 bg-slate-50 p-4 text-center text-xs text-slate-500">
          OpenStreetMap interactive preview unavailable in this environment.
        </div>
      );
    }
    return this.props.children;
  }
}

export const ComplaintMap: React.FC<ComplaintMapProps> = ({
  complaints,
  heightClass = 'h-72',
  heatmapMode = false,
  onSelectComplaint,
}) => {
  const validComplaints = complaints.filter(
    (c) => Number.isFinite(c.latitude) && Number.isFinite(c.longitude)
  );
  const center: [number, number] =
    validComplaints.length === 1
      ? [validComplaints[0].latitude, validComplaints[0].longitude]
      : validComplaints.length > 1
        ? [
            validComplaints.reduce((sum, c) => sum + c.latitude, 0) / validComplaints.length,
            validComplaints.reduce((sum, c) => sum + c.longitude, 0) / validComplaints.length,
          ]
        : [12.3135, 76.641];

  const zoom = complaints.length === 1 ? 15 : 12;

  return (
    <div className={`w-full overflow-hidden rounded-lg border border-slate-200 ${heightClass}`}>
      <MapErrorBoundary>
        <MapContainer
          center={center}
          zoom={zoom}
          scrollWheelZoom={false}
          className="h-full w-full"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          {complaints.map((c) => {
            const color = PRIORITY_COLORS[c.aiPriority];
            const radius = heatmapMode
              ? c.isRecurring
                ? 22
                : c.aiPriority === 'High'
                ? 18
                : 12
              : c.isRecurring
              ? 10
              : 8;

            return (
              <CircleMarker
                key={c.id}
                center={[c.latitude, c.longitude]}
                radius={radius}
                pathOptions={{
                  color,
                  fillColor: color,
                  fillOpacity: heatmapMode ? 0.38 : 0.78,
                  weight: c.isRecurring ? 3 : 2,
                }}
              >
                <Popup>
                  <div className="min-w-[200px] space-y-1.5 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-[#0f2942]">{c.id}</span>
                      <PriorityBadge priority={c.aiPriority} />
                    </div>
                    <p className="font-semibold text-slate-800">{c.title}</p>
                    <p className="text-slate-600">{c.location}</p>
                    <div className="flex items-center justify-between pt-1">
                      <StatusBadge status={computeEffectiveStatus(c)} />
                      {onSelectComplaint && (
                        <button
                          type="button"
                          onClick={() => onSelectComplaint(c.id)}
                          className="font-semibold text-blue-700 hover:underline"
                        >
                          Inspect
                        </button>
                      )}
                    </div>
                  </div>
                </Popup>
              </CircleMarker>
            );
          })}
        </MapContainer>
      </MapErrorBoundary>
    </div>
  );
};
