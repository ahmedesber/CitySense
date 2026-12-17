import { NextResponse } from 'next/server';
import detections from '@/data/detections.json';

export function GET() {
  return NextResponse.json(detections);
}
