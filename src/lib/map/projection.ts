import type { GeoFeature, MapRegion } from "./types";

export const SVG_WIDTH = 640;
export const SVG_HEIGHT = 760;

interface GeoBounds {
  minLng: number;
  maxLng: number;
  minLat: number;
  maxLat: number;
}

const REGION_BOUNDS: Record<MapRegion, GeoBounds> = {
  DE: {
    minLng: 5.7,
    maxLng: 15.25,
    minLat: 47.15,
    maxLat: 55.15,
  },
  DACH: {
    minLng: 5.7,
    maxLng: 17.25,
    minLat: 45.7,
    maxLat: 55.15,
  },
};

function mercatorY(latDeg: number): number {
  const rad = (latDeg * Math.PI) / 180;
  return Math.log(Math.tan(Math.PI / 4 + rad / 2));
}

export interface SvgProjector {
  project: (lat: number, lng: number) => [number, number];
  featureToPath: (feature: GeoFeature) => string;
}

/**
 * Create an aspect-preserving Web Mercator SVG projector for DE or DACH bounds.
 */
export function createProjector(region: MapRegion, padding = 24): SvgProjector {
  const bounds = REGION_BOUNDS[region];
  const xMin = bounds.minLng;
  const xMax = bounds.maxLng;
  const yMin = mercatorY(bounds.minLat);
  const yMax = mercatorY(bounds.maxLat);

  // Convert longitude span to radians so x and mercatorY share identical scale units
  const xRadSpan = ((xMax - xMin) * Math.PI) / 180;
  const yRadSpan = yMax - yMin;

  const usableW = SVG_WIDTH - padding * 2;
  const usableH = SVG_HEIGHT - padding * 2;
  const scale = Math.min(usableW / xRadSpan, usableH / yRadSpan);

  const renderedW = xRadSpan * scale;
  const renderedH = yRadSpan * scale;
  const offsetX = padding + (usableW - renderedW) / 2;
  const offsetY = padding + (usableH - renderedH) / 2;

  const project = (lat: number, lng: number): [number, number] => {
    const xRad = ((lng - xMin) * Math.PI) / 180;
    const yRad = yMax - mercatorY(lat);
    const x = offsetX + xRad * scale;
    const y = offsetY + yRad * scale;
    return [Math.round(x * 10) / 10, Math.round(y * 10) / 10];
  };

  const ringToPath = (ring: number[][]): string => {
    if (ring.length === 0) return "";
    const parts: string[] = [];
    for (let i = 0; i < ring.length; i++) {
      const [lng, lat] = ring[i];
      const [x, y] = project(lat, lng);
      parts.push(i === 0 ? `M${x},${y}` : `L${x},${y}`);
    }
    parts.push("Z");
    return parts.join("");
  };

  const featureToPath = (feature: GeoFeature): string => {
    const { type, coordinates } = feature.geometry;
    if (type === "Polygon") {
      return (coordinates as number[][][]).map(ringToPath).join("");
    }
    return (coordinates as number[][][][])
      .flatMap((poly) => poly.map(ringToPath))
      .join("");
  };

  return { project, featureToPath };
}
