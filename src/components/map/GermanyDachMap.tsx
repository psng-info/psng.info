import { useMemo, useState } from "react";
import { useCopy } from "@/i18n/copy";
import dachGeoJson from "@/data/dachGeo.json";
import { createProjector, SVG_HEIGHT, SVG_WIDTH } from "@/lib/map/projection";
import type { CityCluster, GeoCollection, MapRegion } from "@/lib/map/types";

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
]);

const CITY_DISPLAY_SHORT: Record<string, string> = {
  "Frankfurt am Main": "Frankfurt",
  Munich: "München",
  Cologne: "Köln",
  Zurich: "Zürich",
};

interface GermanyDachMapProps {
  region: MapRegion;
  clusters: CityCluster[];
  selectedCity: string | null;
  onSelectCity: (cityKey: string | null) => void;
}

export function GermanyDachMap({
  region,
  clusters,
  selectedCity,
  onSelectCity,
}: GermanyDachMapProps) {
  const c = useCopy();
  const [hoveredKey, setHoveredKey] = useState<string | null>(null);
  const [focusedKey, setFocusedKey] = useState<string | null>(null);

  const projector = useMemo(() => createProjector(region, 24), [region]);

  const { contextFeatures, deFeatures } = useMemo(() => {
    const context = geo.features.filter((f) => f.properties.country !== "DE");
    const de = geo.features.filter((f) => f.properties.country === "DE");
    return {
      contextFeatures: context.map((f) => ({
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

  const projectedClusters = useMemo(() => {
    return clusters
      .map((cluster) => {
        const [x, y] = projector.project(cluster.lat, cluster.lng);
        const count = cluster.labs.length;
        const radius = count >= 8 ? 14 : count >= 3 ? 11 : count === 2 ? 8.5 : 6.5;
        return { cluster, x, y, count, radius };
      })
      .sort((a, b) => b.count - a.count);
  }, [clusters, projector]);

  const hoveredItem = useMemo(
    () => projectedClusters.find((p) => p.cluster.key === hoveredKey) ?? null,
    [projectedClusters, hoveredKey],
  );

  return (
    <div className="rounded-2xl border border-border bg-card">
      <div className="relative overflow-hidden rounded-t-2xl bg-[#FAF7F8]">
        <svg
          viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
          role="group"
          aria-label={c.map.mapCanvas.ariaLabel}
          className="block h-auto w-full select-none"
        >
          <title>{c.map.mapCanvas.ariaLabel}</title>

          {/* Neighboring CH / AT context borders */}
          <g aria-hidden="true">
            {contextFeatures.map((feat) => {
              const showActiveCh = region === "DACH" && feat.country === "CH";
              return (
                <path
                  key={feat.key}
                  d={feat.d}
                  fill={showActiveCh ? "#FFFFFF" : "#F2ECEE"}
                  stroke={showActiveCh ? "#CFC2C7" : "#E5DCE0"}
                  strokeWidth={showActiveCh ? 1.2 : 0.9}
                  strokeLinejoin="round"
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
                strokeWidth={1.1}
                strokeLinejoin="round"
              />
            ))}
          </g>

          {/* City clusters */}
          <g>
            {projectedClusters.map(({ cluster, x, y, count, radius }) => {
              const isSelected = selectedCity === cluster.key;
              const isHovered = hoveredKey === cluster.key;
              const isFocused = focusedKey === cluster.key;
              const pinLabel =
                count === 1
                  ? `${cluster.city}: ${c.map.mapCanvas.pinSingle}`
                  : `${cluster.city}: ${count} ${c.map.mapCanvas.pinMulti}`;

              const fill = cluster.isForensicOnly
                ? "#6E6166"
                : isSelected
                  ? "#7A163C"
                  : "hsl(339, 63%, 48%)";

              const showCityLabel =
                isSelected || isHovered || isFocused || MAJOR_CITY_LABELS.has(cluster.city);
              const shortCity = CITY_DISPLAY_SHORT[cluster.city] ?? cluster.city;

              return (
                <g
                  key={cluster.key}
                  transform={`translate(${x}, ${y})`}
                  className="cursor-pointer"
                >
                  {/* Keyboard focus ring */}
                  {isFocused && (
                    <circle
                      r={radius + 6.5}
                      fill="none"
                      stroke="#1F191C"
                      strokeWidth={2}
                      pointerEvents="none"
                    />
                  )}

                  {/* Halo when selected or hosting active clinical trials */}
                  {(isSelected || cluster.hasTrials) && (
                    <circle
                      r={radius + (isSelected ? 4.5 : 3.5)}
                      fill="none"
                      stroke={isSelected ? "#7A163C" : "hsl(339, 63%, 48%)"}
                      strokeWidth={isSelected ? 2 : 1.3}
                      strokeOpacity={isSelected ? 0.95 : 0.45}
                      strokeDasharray={cluster.hasTrials && !isSelected ? "3 2" : undefined}
                      pointerEvents="none"
                    />
                  )}

                  <circle
                    r={Math.max(radius + 6, 13)}
                    fill="transparent"
                    role="button"
                    tabIndex={0}
                    aria-label={pinLabel}
                    aria-pressed={isSelected}
                    onClick={() => onSelectCity(isSelected ? null : cluster.key)}
                    onMouseEnter={() => setHoveredKey(cluster.key)}
                    onMouseLeave={() => setHoveredKey((prev) => (prev === cluster.key ? null : prev))}
                    onFocus={() => {
                      setHoveredKey(cluster.key);
                      setFocusedKey(cluster.key);
                    }}
                    onBlur={() => {
                      setHoveredKey((prev) => (prev === cluster.key ? null : prev));
                      setFocusedKey((prev) => (prev === cluster.key ? null : prev));
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        onSelectCity(isSelected ? null : cluster.key);
                      }
                    }}
                    className="focus:outline-none"
                  />

                  <circle
                    r={isHovered || isSelected ? radius + 1 : radius}
                    fill={fill}
                    stroke="#FFFFFF"
                    strokeWidth={1.8}
                    pointerEvents="none"
                  />

                  {/* Small amber indicator dot when city offers student opportunities */}
                  {cluster.hasStudentOpps && !cluster.isForensicOnly && (
                    <circle
                      cx={radius * 0.72}
                      cy={-radius * 0.72}
                      r={2.8}
                      fill="#D97706"
                      stroke="#FFFFFF"
                      strokeWidth={1.1}
                      pointerEvents="none"
                    />
                  )}

                  {count > 1 && (
                    <text
                      textAnchor="middle"
                      dominantBaseline="central"
                      fill="#FFFFFF"
                      fontSize={count >= 10 ? 10 : 9.5}
                      fontWeight={700}
                      className="font-heading tabular-nums pointer-events-none"
                    >
                      {count}
                    </text>
                  )}

                  {showCityLabel && (
                    <text
                      x={cluster.city === "Freiburg" || cluster.city === "Basel" ? -radius - 5 : radius + 5}
                      y={cluster.city === "Bonn" ? 7 : cluster.city === "Cologne" ? -4 : 3.5}
                      textAnchor={
                        cluster.city === "Freiburg" || cluster.city === "Basel" ? "end" : "start"
                      }
                      fontSize={isSelected || isHovered ? 11.5 : 10}
                      fontWeight={isSelected || isHovered ? 700 : 600}
                      fill={isSelected ? "#7A163C" : "#2D2327"}
                      stroke="#FAF7F8"
                      strokeWidth={3}
                      paintOrder="stroke"
                      className="font-heading pointer-events-none"
                    >
                      {shortCity}
                    </text>
                  )}
                </g>
              );
            })}
          </g>
        </svg>

        {/* Non-blocking hover/focus card */}
        {hoveredItem && (
          <div
            aria-live="polite"
            className="pointer-events-none absolute left-3 top-3 max-w-[260px] rounded-xl border border-border bg-card/95 px-3 py-2 shadow-sm"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-heading text-xs font-semibold text-foreground">
                {hoveredItem.cluster.city} ({hoveredItem.cluster.country})
              </span>
              <span className="font-heading text-xs font-semibold tabular-nums text-primary">
                {hoveredItem.count === 1
                  ? c.map.mapCanvas.pinSingle
                  : `${hoveredItem.count} ${c.map.mapCanvas.pinMulti}`}
              </span>
            </div>
            <p className="mt-0.5 truncate text-xs text-muted-foreground">
              {hoveredItem.cluster.labs[0]?.institution}
            </p>
            {hoveredItem.cluster.hasTrials && (
              <p className="mt-1 font-heading text-[11px] font-medium text-primary">
                {c.map.mapCanvas.hasTrialsTag}
              </p>
            )}
          </div>
        )}
      </div>

      {/* Compact cartographic legend */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-border px-4 py-3 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <span
            className="inline-block h-2.5 w-2.5 rounded-full bg-primary"
            aria-hidden="true"
          />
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
          <span
            className="inline-block h-2.5 w-2.5 rounded-full bg-[#D97706]"
            aria-hidden="true"
          />
          {c.map.mapCanvas.legendStudent}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span
            className="inline-block h-2.5 w-2.5 rounded-full bg-[#6E6166]"
            aria-hidden="true"
          />
          {c.map.mapCanvas.legendForensic}
        </span>
      </div>
    </div>
  );
}
