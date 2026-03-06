"use client";

import { Card } from "../ui/card";

export default function PixelThoughtsEmbed() {
  return (
    <Card className="p-0 overflow-hidden rounded-xl">
      <iframe
        src="https://www.pixelthoughts.co"
        title="Pixel Thoughts"
        className="w-full h-[620px] border-0"
        sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
        allowFullScreen
      />
    </Card>
  );
}
