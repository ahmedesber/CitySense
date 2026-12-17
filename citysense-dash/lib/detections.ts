import raw from '@/data/detections.json';

// One entry per box the model drew, written by main.py.
type RawDetection = {
  id: number;
  confidence: number;
  location: { lat: number; lng: number };
  timestamp: string; // index of the video frame
};

export type Detection = {
  id: number;
  confidence: number;
  frame: number;
  lat: number;
  lng: number;
};

// The sample video has no GPS, so main.py gives every detection the same point.
// To make them readable on a map, pins are spread along a simulated route that
// starts at that point and moves forward with the frame number.
const STEP = { lat: 0.00009, lng: -0.00021 };
const BEND = 0.0012;
const SIDE = 0.0003;

function onSimulatedRoute(d: RawDetection, indexInFrame: number): Detection {
  const frame = Number(d.timestamp);
  return {
    id: d.id,
    confidence: d.confidence,
    frame,
    lat: d.location.lat + frame * STEP.lat + Math.sin(frame / 16) * BEND + indexInFrame * SIDE,
    lng: d.location.lng + frame * STEP.lng,
  };
}

const perFrame = new Map<string, number>();
export const detections: Detection[] = (raw as RawDetection[]).map((d) => {
  const n = perFrame.get(d.timestamp) ?? 0;
  perFrame.set(d.timestamp, n + 1);
  return onSimulatedRoute(d, n);
});

export const stats = {
  total: detections.length,
  frames: perFrame.size,
  average: detections.length
    ? detections.reduce((sum, d) => sum + d.confidence, 0) / detections.length
    : 0,
  highest: detections.reduce((max, d) => Math.max(max, d.confidence), 0),
};
