import { NextResponse } from "next/server";

interface EarthquakeProperties {
  place: string;
  mag: number | null;
  time: number;
  url: string;
}

interface EarthquakeFeature {
  id: string;
  properties: EarthquakeProperties;
  geometry: {
    coordinates: [number, number, number];
  };
}

interface USGSResponse {
  features: EarthquakeFeature[];
}

export async function GET() {
  try {
    const response = await fetch(
      "https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_day.geojson",
      {
        next: { revalidate: 60 },
      }
    );

    if (!response.ok) {
      return NextResponse.json(
        { error: "Failed to fetch earthquake data" },
        { status: 500 }
      );
    }

    const data: USGSResponse = await response.json();

    const earthquakes = data.features.map((item) => ({
      id: item.id,
      place: item.properties.place,
      magnitude: item.properties.mag,
      time: item.properties.time,
      url: item.properties.url,
      coordinates: item.geometry.coordinates,
    }));

    return NextResponse.json({
      count: earthquakes.length,
      earthquakes,
    });
  } catch {
    return NextResponse.json(
      { error: "Server error" },
      { status: 500 }
    );
  }
}