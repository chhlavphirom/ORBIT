
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const city = searchParams.get("city") || "Phnom Penh";

    // 1. Find the city coordinates
    const geoUrl = new URL("https://geocoding-api.open-meteo.com/v1/search");
    geoUrl.searchParams.set("name", city);
    geoUrl.searchParams.set("count", "1");
    geoUrl.searchParams.set("language", "en");
    geoUrl.searchParams.set("format", "json");

    const geoResponse = await fetch(geoUrl.toString(), {
      next: { revalidate: 3600 },
    });

    if (!geoResponse.ok) {
      return NextResponse.json(
        { error: "City search failed" },
        { status: 500 }
      );
    }

    const geoData = await geoResponse.json();
    const place = geoData.results?.[0];

    if (!place) {
      return NextResponse.json(
        { error: `City "${city}" not found` },
        { status: 404 }
      );
    }

    // 2. Get weather for the city
    const weatherUrl = new URL("https://api.open-meteo.com/v1/forecast");
    weatherUrl.searchParams.set("latitude", place.latitude.toString());
    weatherUrl.searchParams.set("longitude", place.longitude.toString());
    weatherUrl.searchParams.set(
      "current",
      "temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m"
    );
    weatherUrl.searchParams.set("timezone", "auto");

    const weatherResponse = await fetch(weatherUrl.toString(), {
      next: { revalidate: 600 },
    });

    if (!weatherResponse.ok) {
      return NextResponse.json(
        { error: "Failed to fetch weather data" },
        { status: 500 }
      );
    }

    const weatherData = await weatherResponse.json();
    const current = weatherData.current;

    // 3. Return city and weather data
    return NextResponse.json({
      location: `${place.name}, ${place.country}`,
      city: place.name,
      country: place.country,
      latitude: place.latitude,
      longitude: place.longitude,
      temperature: current.temperature_2m,
      humidity: current.relative_humidity_2m,
      feelsLike: current.apparent_temperature,
      windSpeed: current.wind_speed_10m,
      weatherCode: current.weather_code,
      updatedAt: current.time,
      units: {
        temperature: current.temperature_2m,
        humidity: current.relative_humidity_2m,
        windSpeed: current.wind_speed_10m,
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Weather API error" },
      { status: 500 }
    );
  }
}
