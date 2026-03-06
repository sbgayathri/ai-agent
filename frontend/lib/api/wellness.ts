const BASE = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000";

export type BreathingPreset = {
  id: string;
  name: string;
  inhale: number;
  hold: number;
  exhale: number;
  cycles: number;
};

export type SoundPreset = { id: string; name: string; url: string };
export type WellnessGame = { id: string; name: string; type: "breathing" | "sound" | "game" };

export async function fetchBreathingPresets(): Promise<BreathingPreset[]> {
  const res = await fetch(`${BASE}/api/wellness/breathing-presets`, { cache: "no-store" });
  const data = await res.json();
  return data.presets || [];
}

export async function fetchSoundPresets(): Promise<SoundPreset[]> {
  const res = await fetch(`${BASE}/api/wellness/sounds`, { cache: "no-store" });
  const data = await res.json();
  return data.sounds || [];
}

export async function fetchGames(): Promise<WellnessGame[]> {
  const res = await fetch(`${BASE}/api/wellness/games`, { cache: "no-store" });
  const data = await res.json();
  return data.games || [];
}

export async function logWellnessActivity(input: {
  userId: string;
  type: "breathing" | "sound" | "game";
  name: string;
  duration?: number;
}) {
  const res = await fetch(`${BASE}/api/wellness/log`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  return res.json();
}
