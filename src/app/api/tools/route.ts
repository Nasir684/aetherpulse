// src/app/api/tools/route.ts - Weather (Free Open-Meteo, no key) + General Q
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { question } = await req.json();
    const q = (question || "").toLowerCase();
    // Weather for D.I. Khan / Pakistan
    if (q.includes("mausam") || q.includes("weather") || q.includes("barish") || q.includes("garmi")) {
      // D.I. Khan: 31.83, 70.90 | Lahore: 31.55, 74.34 | Karachi: 24.86, 67.00
      let lat = 31.83, lon = 70.90, city = "D.I. Khan";
      if (q.includes("lahore")) { lat = 31.55; lon = 74.34; city = "Lahore"; }
      if (q.includes("karachi")) { lat = 24.86; lon = 67.0; city = "Karachi"; }
      if (q.includes("islamabad") || q.includes("pindi")) { lat = 33.68; lon = 73.05; city = "Islamabad"; }
      if (q.includes("peshawar")) { lat = 34.0; lon = 71.57; city = "Peshawar"; }
      const w = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,precipitation,weather_code,wind_speed_10m&timezone=Asia%2FKarachi`).then(r => r.json());
      const c = w.current;
      const codeMap: any = { 0: "Saaf Aasman ☀️", 1: "Halke Baadal 🌤️", 2: "Baadal ☁️", 3: "Zyada Baadal ☁️", 61: "Halki Barish 🌧️", 63: "Barish 🌧️", 95: "Toofan ⛈️" };
      const desc = codeMap[c.weather_code] || "Mausam theek hai";
      return NextResponse.json({ ok: true, text: `🌦️ ${city} ka Mausam: ${desc}\n🌡️ Temperature: ${c.temperature_2m}°C\n💧 Humidity: ${c.relative_humidity_2m}%\n💨 Hawa: ${c.wind_speed_10m} km/h\n🌧️ Barish: ${c.precipitation} mm`, type: "weather" });
    }
    return NextResponse.json({ ok: false, error: "Use Tutor chat for general questions" });
  } catch (e: any) { return NextResponse.json({ ok: false, error: e.message }, { status: 500 }); }
}
