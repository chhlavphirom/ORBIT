
"use client";

import dynamic from "next/dynamic";

const EarthquakeMap = dynamic(() => import("./EarthquakeMap"), {
  ssr: false,
  loading: () => (
    <div className="orbit-map-loading-page">
      Loading ORBIT Global Map...
    </div>
  ),
});

export default function GlobalMapPage() {
  return (
    <main className="global-map-page">
      <EarthquakeMap />
    </main>
  );
}
