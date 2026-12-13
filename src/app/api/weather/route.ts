export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const city = (url.searchParams.get("city") || "Wana").toLowerCase();
    let lat = 32.30, lon = 69.59, name = "Wana";
    if (city.includes("dera")) { lat = 31.83; lon = 70.90; name = "Dera Ismail Khan"; }
    if (city.includes("peshawar")) { lat = 34.0; lon = 71.58; name = "Peshawar"; }
    if (city.includes("lahore")) { lat = 31.54; lon = 74.34; name = "Lahore"; }
    if (city.includes("karachi")) { lat = 24.86; lon = 67.0; name = "Karachi"; }
    if (city.includes("islamabad")) { lat = 33.68; lon = 73.05; name = "Islamabad"; }
    const res = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,precipitation,weather_code&daily=precipitation_sum,temperature_2m_max,temperature_2m_min&timezone=Asia%2FKarachi&forecast_days=3`);
    const data = await res.json();
    return Response.json({ ok: true, city: name, current: data.current, daily: data.daily });
  } catch (e: any) {
    return Response.json({ ok: false, error: e.message }, { status: 500 });
  }
}
