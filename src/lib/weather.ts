// src/lib/weather.ts - Real Weather for Wana / Any City
export async function getWeather(city: string) {
  const key = process.env.OPENWEATHER_API_KEY;
  if (!key) return "";
  try {
    const res = await fetch(`https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${key}&units=metric`);
    if (!res.ok) return "";
    const d = await res.json();
    return `Weather in ${d.name}: ${d.weather?.[0]?.description}, Temp ${Math.round(d.main?.temp)}°C, Feels like ${Math.round(d.main?.feels_like)}°C, Humidity ${d.main?.humidity}%, Wind ${d.wind?.speed} m/s.`;
  } catch { return ""; }
}
