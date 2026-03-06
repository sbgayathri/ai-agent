"use client";

import { Card } from "../ui/card";

export default function ORelaxEmbed() {
  return (
    <Card className="p-0 overflow-hidden rounded-xl">
      <iframe
        src="https://orelax.app/"
        title="O Relax - Ambient Sounds"
        className="w-full h-[720px] border-0"
        sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
        allow="autoplay"
        allowFullScreen
      />
    </Card>
  );
}
