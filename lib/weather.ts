export type Weather = 'clear' | 'cloud' | 'rain';
export type Sky = 'night' | 'clear' | 'dawn' | 'day' | 'dusk' | 'grey';

export const localTime = () => new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Jakarta' });

export function minutesNow() {
  const [hours, minutes] = localTime().split(':').map(Number);
  return hours * 60 + minutes;
}

let asked: Promise<Weather> | undefined;
// WMO codes: 0 to 2 are clear to partly cloudy, 3 to 48 overcast or fog, 51 and up some kind of rain
export const weather = () => asked ??= fetch('https://api.open-meteo.com/v1/forecast?latitude=-6.18&longitude=106.63&current=weather_code', { signal: AbortSignal.timeout(6000) })
  .then(response => response.json())
  .then(({ current }): Weather => (current.weather_code < 3 ? 'clear' : current.weather_code < 51 ? 'cloud' : 'rain'))
  .catch((): Weather => 'rain');

export function skyFor(minutes: number, outside: Weather): Sky {
  const hour = minutes / 60, phase = hour < 5.25 || hour >= 18.5 ? 'night' : hour < 6.25 ? 'dawn' : hour < 17.5 ? 'day' : 'dusk';
  if (phase === 'night') return outside === 'clear' ? 'clear' : 'night';
  return outside === 'clear' ? phase : 'grey';
}
