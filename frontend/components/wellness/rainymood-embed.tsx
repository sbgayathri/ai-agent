"use client";

import { Card } from "../ui/card";

export default function RainyMoodEmbed() {
  return (
    <Card className="p-0 overflow-hidden rounded-xl">
      <iframe
        src="https://www.rainymood.com/"
        title="Rainy Mood"
        className="w-full h-[420px] border-0"
        sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
        allow="autoplay"
        allowFullScreen
      />
    </Card>
  );
}
