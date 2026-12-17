'use client';
import { useState } from 'react';
import Map, { Marker, Popup } from 'react-map-gl/mapbox';
import { Activity, Gauge, ScanSearch } from 'lucide-react';
import 'mapbox-gl/dist/mapbox-gl.css';
import { detections, stats, type Detection } from '@/lib/detections';

const percent = (n: number) => `${Math.round(n * 100)}%`;

const LEVELS = [
  { min: 0.6, label: '60% and above', color: '#ef4444' },
  { min: 0.4, label: '40% to 59%', color: '#f59e0b' },
  { min: 0, label: 'Below 40%', color: '#94a3b8' },
];
const colorOf = (confidence: number) =>
  (LEVELS.find((l) => confidence >= l.min) ?? LEVELS[LEVELS.length - 1]).color;

const lats = detections.map((d) => d.lat);
const lngs = detections.map((d) => d.lng);
const initialView = detections.length
  ? {
      bounds: [
        [Math.min(...lngs), Math.min(...lats)],
        [Math.max(...lngs), Math.max(...lats)],
      ] as [[number, number], [number, number]],
      fitBoundsOptions: { padding: 40, maxZoom: 16 },
    }
  : { longitude: 56.3265, latitude: 25.1288, zoom: 12 };

export default function Dashboard() {
  const [selected, setSelected] = useState<Detection | null>(null);

  return (
    <main className="min-h-screen bg-slate-950 text-white p-4 sm:p-8 font-sans">
      <header className="mb-8 border-b border-slate-800 pb-6">
        <h1 className="text-4xl sm:text-5xl font-black tracking-tighter text-blue-500 italic">CITYSENSE</h1>
        <p className="mt-1 text-slate-400">Potholes found in a sample road video by a fine-tuned YOLOv8 Nano model</p>
      </header>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 mb-8">
        <MetricCard
          title="Detections"
          value={String(stats.total)}
          icon={<ScanSearch className="text-blue-500" />}
          subtitle={`Across ${stats.frames} video frames, so one pothole can count many times`}
        />
        <MetricCard
          title="Average confidence"
          value={percent(stats.average)}
          icon={<Gauge className="text-amber-500" />}
          subtitle="How sure the model was, on average"
        />
        <MetricCard
          title="Highest confidence"
          value={percent(stats.highest)}
          icon={<Activity className="text-red-500" />}
          subtitle="The model's single surest detection"
        />
      </section>

      <div className="mb-4 flex flex-wrap items-center justify-between gap-x-8 gap-y-3 text-sm">
        <p className="text-slate-300">
          <strong className="text-white">Simulated route.</strong> The detections are real, but the video has no GPS.
        </p>
        <ul className="flex flex-wrap gap-x-5 gap-y-2 text-slate-300" aria-label="Pin colours by confidence">
          {LEVELS.map((l) => (
            <li key={l.label} className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-full" style={{ background: l.color }} />
              {l.label}
            </li>
          ))}
        </ul>
      </div>

      <div className="relative h-[420px] sm:h-[600px] rounded-3xl overflow-hidden border border-slate-800">
        <Map
          initialViewState={initialView}
          style={{ width: '100%', height: '100%' }}
          mapStyle="mapbox://styles/mapbox/dark-v11"
          mapboxAccessToken="pk.eyJ1IjoiYWhtZWRlc2JlciIsImEiOiJjbWxndG02OGUwMXBuM2ZzZnE4czcwdHZ0In0._1pXoIwf7O9eyXosUliBag"
        >
          {detections.map((d) => (
            <Marker
              key={d.id}
              longitude={d.lng}
              latitude={d.lat}
              onClick={(e) => {
                e.originalEvent.stopPropagation();
                setSelected(d);
              }}
            >
              <button
                type="button"
                aria-label={`Detection ${d.id}, ${percent(d.confidence)} confidence`}
                className="block h-3.5 w-3.5 cursor-pointer rounded-full border border-white/80"
                style={{ background: colorOf(d.confidence) }}
              />
            </Marker>
          ))}
          {selected && (
            <Popup
              key={selected.id}
              longitude={selected.lng}
              latitude={selected.lat}
              offset={12}
              closeButton={false}
              onClose={() => setSelected(null)}
            >
              <div className="text-sm text-slate-900">
                <strong>Detection {selected.id}</strong>
                <br />
                {percent(selected.confidence)} confidence, frame {selected.frame}
              </div>
            </Popup>
          )}
        </Map>
      </div>
    </main>
  );
}

function MetricCard({ title, value, icon, subtitle }: {
  title: string;
  value: string;
  icon: React.ReactNode;
  subtitle: string;
}) {
  return (
    <div className="bg-slate-900/60 border border-slate-800 p-6 sm:p-8 rounded-3xl">
      <div className="flex items-center gap-3 text-slate-300 mb-3 text-sm font-semibold">
        {icon} {title}
      </div>
      <div className="text-5xl font-black mb-2 tracking-tight">{value}</div>
      <div className="text-slate-400 text-sm">{subtitle}</div>
    </div>
  );
}
