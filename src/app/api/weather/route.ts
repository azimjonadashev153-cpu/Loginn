import { NextRequest, NextResponse } from "next/server";

export const revalidate = 900;

const fallback = {
  current: { temperature_2m: 23, relative_humidity_2m: 42, apparent_temperature: 24, weather_code: 1, wind_speed_10m: 9 },
  daily: { sunrise: ["2026-04-12T06:43"], sunset: ["2026-04-12T18:19"], uv_index_max: [5.2] },
  source: "fallback",
};

export async function GET(request: NextRequest) {
  const latitude = Number(request.nextUrl.searchParams.get("lat") ?? "41.2995");
  const longitude = Number(request.nextUrl.searchParams.get("lng") ?? "69.2401");

  if (!Number.isFinite(latitude) || !Number.isFinite(longitude) || Math.abs(latitude) > 90 || Math.abs(longitude) > 180) {
    return NextResponse.json({ error: "Invalid coordinates" }, { status: 400 });
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 3500);

  try {
    const url = new URL("https://api.open-meteo.com/v1/forecast");
    url.searchParams.set("latitude", latitude.toFixed(4));
    url.searchParams.set("longitude", longitude.toFixed(4));
    url.searchParams.set("current", "temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m");
    url.searchParams.set("daily", "sunrise,sunset,uv_index_max");
    url.searchParams.set("timezone", "auto");
    const response = await fetch(url, { signal: controller.signal, next: { revalidate: 900 } });
    if (!response.ok) throw new Error("Weather provider unavailable");
    const data = await response.json();
    return NextResponse.json({ ...data, source: "open-meteo" }, { headers: { "Cache-Control": "public, s-maxage=900, stale-while-revalidate=3600" } });
  } catch {
    return NextResponse.json(fallback, { headers: { "Cache-Control": "public, s-maxage=60" } });
  } finally {
    clearTimeout(timeout);
  }
}
