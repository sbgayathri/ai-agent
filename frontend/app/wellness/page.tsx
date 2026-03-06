"use client";

import { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { fetchBreathingPresets, fetchSoundPresets, logWellnessActivity, BreathingPreset, SoundPreset } from "../../lib/api/wellness";
import BreathingGuide from "../../components/wellness/breathing-guide";
import SoundPlayer from "../../components/wellness/sound-player";
import MusicPlayer from "../../components/wellness/music-player";
import { Button } from "../../components/ui/button";
import { Card } from "../../components/ui/card";
import { Container } from "../../components/ui/container";
import { useToast } from "../../hooks/use-toast";
// Experiences
const PixelThoughtsEmbed = dynamic(() => import("../../components/games/pixel-thoughts-embed"), { ssr: false });
const FlowSplash = dynamic(() => import("../../components/games/flow-splash"), { ssr: false });
const ORelaxSounds = dynamic(() => import("../../components/wellness/orelax-sounds"), { ssr: false });

// Games
// Removed other games, only Pixel Thoughts is embedded

type Tab = "breathing" | "sounds" | "games";

export default function WellnessPage() {
  const [tab, setTab] = useState<Tab>("breathing");
  const [breathing, setBreathing] = useState<BreathingPreset[]>([]);
  const [sounds, setSounds] = useState<SoundPreset[]>([]);
  const [games, setGames] = useState<WellnessGame[]>([]);
  const [selectedSound, setSelectedSound] = useState<SoundPreset | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    (async () => {
      try {
        const [b, s, g] = await Promise.all([
          fetchBreathingPresets(),
          fetchSoundPresets(),
          fetchGames(),
        ]);
        setBreathing(b);
        // Map backend urls to frontend public folder paths if needed
        setSounds(s.map(x => ({ ...x, url: x.url?.startsWith("/sounds/") ? x.url : undefined })));
        setGames(g); // backend already limited to two
      } catch (e: any) {
        toast({ title: "Failed to load wellness resources", description: e.message, variant: "destructive" });
      }
    })();
  }, [toast]);

  // Single game: Bubble Pop

  async function handleLog(type: "breathing" | "sound" | "game", name: string, duration?: number) {
    try {
      await logWellnessActivity({ userId: "demo-user-id", type, name, duration });
      toast({ title: "Logged", description: `${type} - ${name}` });
    } catch (e: any) {
      toast({ title: "Failed to log", description: e.message, variant: "destructive" });
    }
  }

  return (
    <Container className="max-w-5xl py-8">
      <h1 className="text-3xl font-semibold mb-4">Wellness Toolkit</h1>
      <p className="text-muted-foreground mb-6">Breathing exercises, calming sounds, and simple games to help reduce stress and anxiety.</p>

      <div className="flex gap-2 mb-6">
        <Button variant={tab === "breathing" ? "default" : "outline"} onClick={() => setTab("breathing")}>Breathing</Button>
        <Button variant={tab === "sounds" ? "default" : "outline"} onClick={() => setTab("sounds")}>Sounds</Button>
        <Button variant={tab === "games" ? "default" : "outline"} onClick={() => setTab("games")}>Games</Button>
      </div>

      {tab === "breathing" && (
        <BreathingGuide presets={breathing.length ? breathing : undefined} />
      )}

      {tab === "sounds" && (
        <div className="grid gap-6">
          <ORelaxSounds />
        </div>
      )}

      {tab === "games" && (
        <div className="grid gap-6">
          <Card className="p-4">
            <h3 className="text-xl font-medium mb-2">Pixel Thoughts</h3>
            <p className="text-sm text-muted-foreground mb-4">Exactly the PixelThoughts experience, embedded.</p>
            <PixelThoughtsEmbed />
          </Card>

          <Card className="p-4">
            <h3 className="text-xl font-medium mb-2">Calm Color Flow</h3>
            <p className="text-sm text-muted-foreground mb-4">Soft colorful splashes follow your touch and fade gently</p>
            <FlowSplash />
          </Card>
        </div>
      )}
    </Container>
  );
}
