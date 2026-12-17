import { useEffect, useMemo, useRef, useState } from "react";
import { Minus, Plus, RotateCcw } from "lucide-react";
import { useCopy } from "@/i18n/copy";
import { useLocale } from "@/i18n/locale";
import dachGeoJson from "@/data/dachGeo.json";
import { createProjector, SVG_HEIGHT, SVG_WIDTH } from "@/lib/map/projection";
import { cityKey } from "@/lib/map/filters";
import type { GeoCollection, GeoCountryCode, MapLab, MapRegion } from "@/lib/map/types";

const geo = dachGeoJson as GeoCollection;

const MAJOR_CITY_LABELS = new Set([
  "Berlin",
  "Munich",
  "Mannheim",
  "Tübingen",
  "Jena",
  "Freiburg",
  "Frankfurt am Main",
  "Dresden",
  "Hamburg",
  "Cologne",
  "Bonn",
  "Basel",
  "Zurich",
  "Zürich",
  "Fribourg",
  "Genf",
]);

const CITY_DISPLAY_SHORT: Record<string, string> = {
  "Frankfurt am Main": "Frankfurt",
  Munich: "München",
  Cologne: "Köln",
  Zurich: "Zürich",
};

const MIN_ZOOM = 1;
const MAX_ZOOM = 10;

interface CameraState {
  zoom: number;
  centerX: number;
  centerY: number;
}

const DEFAULT_CAMERA: CameraState = {
  zoom: 1,
  centerX: SVG_WIDTH / 2,
  centerY: SVG_HEIGHT / 2,
};

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

function clampCamera(zoom: number, centerX: number, centerY: number): CameraState {
  const z = clamp(zoom, MIN_ZOOM, MAX_ZOOM);
  if (z <= 1.02) {
    return DEFAULT_CAMERA;
  }
  const vw = SVG_WIDTH / z;
  const vh = SVG_HEIGHT / z;
  const minCx = vw / 2 - 36;
  const maxCx = SVG_WIDTH - vw / 2 + 36;
  const minCy = vh / 2 - 36;
  const maxCy = SVG_HEIGHT - vh / 2 + 36;
  return {
    zoom: z,
    centerX: clamp(centerX, Math.min(minCx, SVG_WIDTH / 2), Math.max(maxCx, SVG_WIDTH / 2)),
    centerY: clamp(centerY, Math.min(minCy, SVG_HEIGHT / 2), Math.max(maxCy, SVG_HEIGHT / 2)),
  };
}

interface ProjectedLab {
  lab: MapLab;
  x: number;
  y: number;
}

interface RenderedNode {
  id: string;
  city: string;
  country: "DE" | "CH";
  cityKeyValue: string;
  x: number;
  y: number;
  labs: MapLab[];
  hasTrials: boolean;
  hasStudentOpps: boolean;
  isForensicOnly: boolean;
}

interface GermanyDachMapProps {
  region: MapRegion;
  labs: MapLab[];
  selectedCity: string | null;
  selectedLabId: string | null;
  onSelectCity: (cityKey: string | null) => void;
  onSelectLab: (labId: string | null) => void;
}

export function GermanyDachMap({
  region,
  labs,
  selectedCity,
  selectedLabId,
  onSelectCity,
  onSelectLab,
}: GermanyDachMapProps) {
  const c = useCopy();
  const locale = useLocale();
  const svgRef = useRef<SVGSVGElement | null>(null);
  const dragRef = useRef<{
    active: boolean;
    moved: boolean;
    startClientX: number;
    startClientY: number;
    startCenterX: number;
    startCenterY: number;
  } | null>(null);

  const [camera, setCamera] = useState<CameraState>(DEFAULT_CAMERA);
  const cameraRef = useRef<CameraState>(DEFAULT_CAMERA);
  const animFrameRef = useRef<number | null>(null);
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null);
  const [focusedNodeId, setFocusedNodeId] = useState<string | null>(null);
  const [hoveredNeighbor, setHoveredNeighbor] = useState<GeoCountryCode | null>(null);

  cameraRef.current = camera;

  const stopAnimation = () => {
    if (animFrameRef.current !== null && typeof cancelAnimationFrame === "function") {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }
  };

  const animateCameraTo = (rawTarget: CameraState, durationMs: number) => {
    stopAnimation();
    const target = clampCamera(rawTarget.zoom, rawTarget.centerX, rawTarget.centerY);
    const prefersReduced =
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (
      durationMs <= 0 ||
      prefersReduced ||
      typeof requestAnimationFrame !== "function"
    ) {
      setCamera(target);
      return;
    }

    const start = cameraRef.current;
    const startLogZ = Math.log(start.zoom);
    const endLogZ = Math.log(target.zoom);
    const t0 = performance.now();

    const step = (now: number) => {
      const progress = clamp((now - t0) / durationMs, 0, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const zoom = Math.exp(startLogZ + (endLogZ - startLogZ) * eased);
      const centerX = start.centerX + (target.centerX - start.centerX) * eased;
      const centerY = start.centerY + (target.centerY - start.centerY) * eased;
      setCamera(clampCamera(zoom, centerX, centerY));

      if (progress < 1) {
        animFrameRef.current = requestAnimationFrame(step);
      } else {
        animFrameRef.current = null;
        setCamera(target);
      }
    };

    animFrameRef.current = requestAnimationFrame(step);
  };

  useEffect(() => {
    stopAnimation();
    setCamera(DEFAULT_CAMERA);
  }, [region]);

  useEffect(() => () => stopAnimation(), []);

  const projector = useMemo(() => createProjector(region, 24), [region]);

  const { neighborFeatures, deFeatures } = useMemo(() => {
    const neighbors = geo.features.filter((f) => f.properties.country !== "DE");
    const de = geo.features.filter((f) => f.properties.country === "DE");
    return {
      neighborFeatures: neighbors.map((f) => ({
        key: f.properties.code,
        country: f.properties.country,
        name: f.properties.name,
        d: projector.featureToPath(f),
      })),
      deFeatures: de.map((f) => ({
        key: f.properties.code,
        name: f.properties.name,
        d: projector.featureToPath(f),
      })),
    };
  }, [projector]);

  const nodes = useMemo<RenderedNode[]>(() => {
    const projected: ProjectedLab[] = labs.map((lab) => {
      const [x, y] = projector.project(lab.lat, lab.lng);
      return { lab, x, y };
    });

    const makeGroupNode = (
      id: string,
      group: ProjectedLab[],
      x: number,
      y: number,
    ): RenderedNode => {
      const groupLabs = group.map((g) => g.lab);
      return {
        id,
        city: groupLabs[0].city,
        country: groupLabs[0].country,
        cityKeyValue: cityKey(groupLabs[0].city, groupLabs[0].country),
        x,
        y,
        labs: groupLabs,
        hasTrials: groupLabs.some((l) => l.trial_ids.length > 0),
        hasStudentOpps: groupLabs.some((l) => l.student_opportunities.available),
        isForensicOnly: groupLabs.every((l) => l.entity_type === "forensic_toxicology"),
      };
    };

    // At default overview, group cleanly by city::country so every city forms a clean cluster
    if (camera.zoom < 1.35) {
      const byCity = new Map<string, ProjectedLab[]>();
      for (const item of projected) {
        const key = cityKey(item.lab.city, item.lab.country);
        const list = byCity.get(key) ?? [];
        list.push(item);
        byCity.set(key, list);
      }

      return [...byCity.entries()]
        .map(([key, group]) => {
          const cx = group.reduce((s, p) => s + p.x, 0) / group.length;
          const cy = group.reduce((s, p) => s + p.y, 0) / group.length;
          const id = group.length === 1 ? `lab:${group[0].lab.id}` : `city:${key}`;
          return makeGroupNode(id, group, cx, cy);
        })
        .sort((a, b) => b.labs.length - a.labs.length);
    }

    // Zoomed in: dynamically cluster by current screen-space pixel distance
    const mergeThresholdSvg = 24 / camera.zoom;
    const clusters: { items: ProjectedLab[]; cx: number; cy: number }[] = [];

    for (const item of projected) {
      let bestIdx = -1;
      let bestDist = Infinity;
      for (let i = 0; i < clusters.length; i++) {
        const d = Math.hypot(item.x - clusters[i].cx, item.y - clusters[i].cy);
        if (d < mergeThresholdSvg && d < bestDist) {
          bestDist = d;
          bestIdx = i;
        }
      }
      if (bestIdx >= 0) {
        const target = clusters[bestIdx];
        target.items.push(item);
        target.cx = target.items.reduce((s, p) => s + p.x, 0) / target.items.length;
        target.cy = target.items.reduce((s, p) => s + p.y, 0) / target.items.length;
      } else {
        clusters.push({ items: [item], cx: item.x, cy: item.y });
      }
    }

    const out: RenderedNode[] = [];
    for (const cl of clusters) {
      const sorted = [...cl.items].sort((a, b) => a.lab.id.localeCompare(b.lab.id));
      // At deep zoom, arrange tightly co-located campus labs in a clean ring without connector lines
      if (sorted.length > 1 && camera.zoom >= 4.8) {
        const ringRadius = (sorted.length <= 4 ? 22 : 28) / camera.zoom;
        sorted.forEach((item, idx) => {
          const angle = (2 * Math.PI * idx) / sorted.length - Math.PI / 2;
          const sx = cl.cx + Math.cos(angle) * ringRadius;
          const sy = cl.cy + Math.sin(angle) * ringRadius;
          out.push(makeGroupNode(`lab:${item.lab.id}`, [item], sx, sy));
        });
      } else if (sorted.length === 1) {
        const only = sorted[0];
        out.push(makeGroupNode(`lab:${only.lab.id}`, sorted, only.x, only.y));
      } else {
        const id = `cluster:${sorted.map((s) => s.lab.id).slice(0, 2).join("+")}:${sorted.length}`;
        out.push(makeGroupNode(id, sorted, cl.cx, cl.cy));
      }
    }

    return out.sort((a, b) => b.labs.length - a.labs.length);
  }, [labs, projector, camera.zoom]);

  const vw = SVG_WIDTH / camera.zoom;
  const vh = SVG_HEIGHT / camera.zoom;
  const vx = camera.centerX - vw / 2;
  const vy = camera.centerY - vh / 2;
  const invZ = 1 / camera.zoom;

  const hoveredItem = useMemo(
    () => nodes.find((n) => n.id === hoveredNodeId) ?? null,
    [nodes, hoveredNodeId],
  );

  const neighborNames = c.map.mapCanvas.countries as Record<GeoCountryCode, string>;
  const hoveredNeighborLabel = hoveredNeighbor ? neighborNames[hoveredNeighbor] : null;

  const computeZoomTarget = (
    prev: CameraState,
    factor: number,
    focusX = prev.centerX,
    focusY = prev.centerY,
  ): CameraState => {
    const nextZoom = clamp(prev.zoom * factor, MIN_ZOOM, MAX_ZOOM);
    if (nextZoom <= 1.02) return DEFAULT_CAMERA;
    const ratio = prev.zoom / nextZoom;
    const nextCx = focusX + (prev.centerX - focusX) * ratio;
    const nextCy = focusY + (prev.centerY - focusY) * ratio;
    return clampCamera(nextZoom, nextCx, nextCy);
  };

  const zoomImmediate = (factor: number, focusX = camera.centerX, focusY = camera.centerY) => {
    stopAnimation();
    setCamera((prev) => computeZoomTarget(prev, factor, focusX, focusY));
  };

  const zoomSmooth = (
    factor: number,
    focusX = cameraRef.current.centerX,
    focusY = cameraRef.current.centerY,
    durationMs = 220,
  ) => {
    const target = computeZoomTarget(cameraRef.current, factor, focusX, focusY);
    animateCameraTo(target, durationMs);
  };

  const handleNodeActivate = (node: RenderedNode) => {
    if (node.labs.length === 1) {
      const only = node.labs[0];
      onSelectCity(node.cityKeyValue);
      onSelectLab(only.id);
      return;
    }

    // Two-stage bubble split: medium zoom into subbubbles when city labs are spread apart, deeper zoom for campus clusters
    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;
    for (const l of node.labs) {
      const [px, py] = projector.project(l.lat, l.lng);
      if (px < minX) minX = px;
      if (px > maxX) maxX = px;
      if (py < minY) minY = py;
      if (py > maxY) maxY = py;
    }

    const span = Math.hypot(maxX - minX, maxY - minY);
    const currentZoom = cameraRef.current.zoom;
    const targetZoom =
      span > 2.2 && currentZoom < 3.4
        ? clamp(Math.max(currentZoom * 1.9, 3.6), MIN_ZOOM, 4.6)
        : clamp(Math.max(currentZoom * 1.65, 5.2), MIN_ZOOM, 7.2);

    animateCameraTo(
      clampCamera(targetZoom, (minX + maxX) / 2, (minY + maxY) / 2),
      420,
    );
    onSelectCity(node.cityKeyValue);
  };

  const clientToSvgPoint = (clientX: number, clientY: number): [number, number] => {
    const svg = svgRef.current;
    if (!svg) return [camera.centerX, camera.centerY];
    const rect = svg.getBoundingClientRect();
    if (!rect.width || !rect.height) return [camera.centerX, camera.centerY];
    const relX = (clientX - rect.left) / rect.width;
    const relY = (clientY - rect.top) / rect.height;
    return [vx + relX * vw, vy + relY * vh];
  };

  return (
    <div className="rounded-2xl border border-border bg-card">
      <div
        className={`relative overflow-hidden rounded-t-2xl bg-[#FAF7F8] ${
          camera.zoom > 1.02 ? "cursor-grab active:cursor-grabbing" : ""
        }`}
        onWheel={(e) => {
          // Only hijack wheel when zoomed in or holding Ctrl/Meta so page scroll stays natural at 1x
          if (!e.ctrlKey && !e.metaKey && camera.zoom <= 1.02) return;
          e.preventDefault();
          const [sx, sy] = clientToSvgPoint(e.clientX, e.clientY);
          const clampedDelta = clamp(e.deltaY, -35, 35);
          const factor = Math.exp(-clampedDelta * 0.0022);
          zoomImmediate(factor, sx, sy);
        }}
        onDoubleClick={(e) => {
          if ((e.target as Element)?.closest("[data-map-pin='true']")) return;
          const [sx, sy] = clientToSvgPoint(e.clientX, e.clientY);
          zoomSmooth(1.35, sx, sy, 260);
        }}
        onPointerDown={(e) => {
          if (camera.zoom <= 1.02 || e.button !== 0) return;
          if ((e.target as Element)?.closest("button")) return;
          stopAnimation();
          dragRef.current = {
            active: true,
            moved: false,
            startClientX: e.clientX,
            startClientY: e.clientY,
            startCenterX: camera.centerX,
            startCenterY: camera.centerY,
          };
        }}
        onPointerMove={(e) => {
          const d = dragRef.current;
          const svg = svgRef.current;
          if (!d || !d.active || !svg) return;
          const dxPx = e.clientX - d.startClientX;
          const dyPx = e.clientY - d.startClientY;
          if (!d.moved && Math.hypot(dxPx, dyPx) < 5) return;
          d.moved = true;
          const rect = svg.getBoundingClientRect();
          if (!rect.width || !rect.height) return;
          const dxSvg = (dxPx / rect.width) * vw;
          const dySvg = (dyPx / rect.height) * vh;
          setCamera((prev) =>
            clampCamera(prev.zoom, d.startCenterX - dxSvg, d.startCenterY - dySvg),
          );
        }}
        onPointerUp={() => {
          if (dragRef.current) dragRef.current.active = false;
        }}
        onPointerLeave={() => {
          if (dragRef.current) dragRef.current.active = false;
        }}
      >
        {/* Top-right zoom controls */}
        <div className="absolute right-3 top-3 z-10 flex flex-col gap-1 rounded-xl border border-border bg-card/95 p-1 shadow-sm">
          <button
            type="button"
            aria-label={c.map.mapCanvas.zoomIn}
            onClick={() => zoomSmooth(1.18)}
            disabled={camera.zoom >= MAX_ZOOM - 0.1}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-foreground transition-colors hover:bg-secondary disabled:opacity-40"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label={c.map.mapCanvas.zoomOut}
            onClick={() => zoomSmooth(1 / 1.18)}
            disabled={camera.zoom <= MIN_ZOOM + 0.02}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-foreground transition-colors hover:bg-secondary disabled:opacity-40"
          >
            <Minus className="h-4 w-4" aria-hidden="true" />
          </button>
          {camera.zoom > 1.02 && (
            <button
              type="button"
              aria-label={c.map.mapCanvas.zoomReset}
              onClick={() => {
                animateCameraTo(DEFAULT_CAMERA, 360);
                onSelectCity(null);
              }}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border-t border-border pt-1 text-primary transition-colors hover:bg-secondary"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>

        <svg
          ref={svgRef}
          viewBox={`${vx} ${vy} ${vw} ${vh}`}
          role="group"
          aria-label={c.map.mapCanvas.ariaLabel}
          className="block h-auto w-full select-none"
        >
          <title>{c.map.mapCanvas.ariaLabel}</title>

          {/* Neighboring European countries with hover highlight & label */}
          <g>
            {neighborFeatures.map((feat) => {
              const isActiveCh = region === "DACH" && feat.country === "CH";
              const isNeighborHovered = hoveredNeighbor === feat.country;
              const fill = isNeighborHovered
                ? isActiveCh
                  ? "#FBF6F8"
                  : "#EAE1E5"
                : isActiveCh
                  ? "#FFFFFF"
                  : "#F2ECEE";
              const stroke = isNeighborHovered
                ? "#9F8F95"
                : isActiveCh
                  ? "#CFC2C7"
                  : "#E4DADF";

              return (
                <path
                  key={feat.key}
                  d={feat.d}
                  fill={fill}
                  stroke={stroke}
                  strokeWidth={(isActiveCh ? 1.2 : 0.9) * invZ}
                  strokeLinejoin="round"
                  data-neighbor={feat.country}
                  onMouseEnter={() => setHoveredNeighbor(feat.country)}
                  onMouseLeave={() =>
                    setHoveredNeighbor((prev) => (prev === feat.country ? null : prev))
                  }
                  className="transition-colors duration-150"
                />
              );
            })}
          </g>

          {/* Germany 16 Bundesländer */}
          <g aria-hidden="true">
            {deFeatures.map((feat) => (
              <path
                key={feat.key}
                d={feat.d}
                fill="#FFFFFF"
                stroke="#D8CCD0"
                strokeWidth={1.1 * invZ}
                strokeLinejoin="round"
                onMouseEnter={() => setHoveredNeighbor(null)}
              />
            ))}
          </g>

          {/* City bubbles / individual lab pins */}
          <g>
            {nodes.map((node) => {
              const count = node.labs.length;
              const isSingle = count === 1;
              const singleLab = isSingle ? node.labs[0] : null;
              const isSelected = Boolean(
                (singleLab && selectedLabId === singleLab.id) ||
                  (!singleLab && selectedCity === node.cityKeyValue),
              );
              const isHovered = hoveredNodeId === node.id;
              const isFocused = focusedNodeId === node.id;

              const baseR = isSingle
                ? 6.5
                : count >= 8
                  ? 14
                  : count >= 3
                    ? 11
                    : 8.5;
              const radius = baseR * invZ;

              const pinLabel = isSingle
                ? `${singleLab!.name[locale]} (${node.city})`
                : `${node.city}: ${count} ${c.map.mapCanvas.pinMulti}`;

              const fill = node.isForensicOnly
                ? "#6E6166"
                : isSelected
                  ? "#7A163C"
                  : "hsl(339, 63%, 48%)";

              const showLabel =
                isSelected ||
                isHovered ||
                isFocused ||
                (camera.zoom >= 3.8 && isSingle) ||
                MAJOR_CITY_LABELS.has(node.city);

              const shortLabel = isSingle && camera.zoom >= 3.8
                ? singleLab!.name[locale].length > 26
                  ? `${singleLab!.name[locale].slice(0, 24)}...`
                  : singleLab!.name[locale]
                : (CITY_DISPLAY_SHORT[node.city] ?? node.city);

              return (
                <g
                  key={node.id}
                  data-map-pin="true"
                  transform={`translate(${node.x}, ${node.y})`}
                  className="cursor-pointer"
                >
                  {isFocused && (
                    <circle
                      r={radius + 6.5 * invZ}
                      fill="none"
                      stroke="#1F191C"
                      strokeWidth={2 * invZ}
                      pointerEvents="none"
                    />
                  )}

                  {(isSelected || node.hasTrials) && (
                    <circle
                      r={radius + (isSelected ? 4.5 : 3.5) * invZ}
                      fill="none"
                      stroke={isSelected ? "#7A163C" : "hsl(339, 63%, 48%)"}
                      strokeWidth={(isSelected ? 2 : 1.3) * invZ}
                      strokeOpacity={isSelected ? 0.95 : 0.45}
                      strokeDasharray={
                        node.hasTrials && !isSelected ? `${3 * invZ} ${2 * invZ}` : undefined
                      }
                      pointerEvents="none"
                    />
                  )}

                  <circle
                    r={Math.max(radius + 6 * invZ, 13 * invZ)}
                    fill="transparent"
                    role="button"
                    tabIndex={0}
                    aria-label={pinLabel}
                    aria-pressed={isSelected}
                    onClick={() => handleNodeActivate(node)}
                    onMouseEnter={() => {
                      setHoveredNodeId(node.id);
                      setHoveredNeighbor(null);
                    }}
                    onMouseLeave={() =>
                      setHoveredNodeId((prev) => (prev === node.id ? null : prev))
                    }
                    onFocus={() => {
                      setHoveredNodeId(node.id);
                      setFocusedNodeId(node.id);
                    }}
                    onBlur={() => {
                      setHoveredNodeId((prev) => (prev === node.id ? null : prev));
                      setFocusedNodeId((prev) => (prev === node.id ? null : prev));
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        handleNodeActivate(node);
                      }
                    }}
                    className="focus:outline-none"
                  />

                  <circle
                    r={isHovered || isSelected ? radius + 1.1 * invZ : radius}
                    fill={fill}
                    stroke="#FFFFFF"
                    strokeWidth={1.8 * invZ}
                    pointerEvents="none"
                  />

                  {node.hasStudentOpps && !node.isForensicOnly && (
                    <circle
                      cx={radius * 0.72}
                      cy={-radius * 0.72}
                      r={2.8 * invZ}
                      fill="#D97706"
                      stroke="#FFFFFF"
                      strokeWidth={1.1 * invZ}
                      pointerEvents="none"
                    />
                  )}

                  {count > 1 && (
                    <text
                      textAnchor="middle"
                      dominantBaseline="central"
                      fill="#FFFFFF"
                      fontSize={(count >= 10 ? 10 : 9.5) * invZ}
                      fontWeight={700}
                      className="font-heading tabular-nums pointer-events-none"
                    >
                      {count}
                    </text>
                  )}

                  {showLabel && (
                    <text
                      x={
                        (node.city === "Freiburg" || node.city === "Basel") && camera.zoom < 3.5
                          ? -radius - 5 * invZ
                          : radius + 5 * invZ
                      }
                      y={
                        node.city === "Bonn" && camera.zoom < 3
                          ? 7 * invZ
                          : node.city === "Cologne" && camera.zoom < 3
                            ? -4 * invZ
                            : 3.5 * invZ
                      }
                      textAnchor={
                        (node.city === "Freiburg" || node.city === "Basel") && camera.zoom < 3.5
                          ? "end"
                          : "start"
                      }
                      fontSize={(isSelected || isHovered ? 11.5 : 10) * invZ}
                      fontWeight={isSelected || isHovered ? 700 : 600}
                      fill={isSelected ? "#7A163C" : "#2D2327"}
                      stroke="#FAF7F8"
                      strokeWidth={3 * invZ}
                      paintOrder="stroke"
                      className="font-heading pointer-events-none"
                    >
                      {shortLabel}
                    </text>
                  )}
                </g>
              );
            })}
          </g>
        </svg>

        {/* Neighbor country hover pill */}
        {!hoveredItem && hoveredNeighborLabel && (
          <div
            aria-live="polite"
            className="pointer-events-none absolute left-3 top-3 rounded-lg border border-border bg-card/95 px-3 py-1.5 font-heading text-xs font-semibold text-foreground shadow-sm"
          >
            {hoveredNeighborLabel}
          </div>
        )}

        {/* Pin / bubble hover card */}
        {hoveredItem && (
          <div
            aria-live="polite"
            className="pointer-events-none absolute left-3 top-3 max-w-[260px] rounded-xl border border-border bg-card/95 px-3 py-2 shadow-sm"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-heading text-xs font-semibold text-foreground">
                {hoveredItem.city} ({hoveredItem.country})
              </span>
              <span className="font-heading text-xs font-semibold tabular-nums text-primary">
                {hoveredItem.labs.length === 1
                  ? c.map.mapCanvas.pinSingle
                  : `${hoveredItem.labs.length} ${c.map.mapCanvas.pinMulti}`}
              </span>
            </div>
            <p className="mt-0.5 truncate text-xs font-medium text-foreground/85">
              {hoveredItem.labs.length === 1
                ? hoveredItem.labs[0].name[locale]
                : hoveredItem.labs[0]?.institution}
            </p>
            {hoveredItem.labs.length > 1 && (
              <p className="mt-1 font-heading text-[11px] text-muted-foreground">
                {c.map.mapCanvas.clickToZoom}
              </p>
            )}
            {hoveredItem.hasTrials && (
              <p className="mt-0.5 font-heading text-[11px] font-medium text-primary">
                {c.map.mapCanvas.hasTrialsTag}
              </p>
            )}
          </div>
        )}
      </div>

      {/* Compact cartographic legend */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-border px-4 py-3 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block h-2.5 w-2.5 rounded-full bg-primary" aria-hidden="true" />
          {c.map.mapCanvas.legendLab}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span
            className="inline-block h-3 w-3 rounded-full border border-dashed border-primary bg-primary/20"
            aria-hidden="true"
          />
          {c.map.mapCanvas.legendTrials}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block h-2.5 w-2.5 rounded-full bg-[#D97706]" aria-hidden="true" />
          {c.map.mapCanvas.legendStudent}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block h-2.5 w-2.5 rounded-full bg-[#6E6166]" aria-hidden="true" />
          {c.map.mapCanvas.legendForensic}
        </span>
      </div>
    </div>
  );
}
