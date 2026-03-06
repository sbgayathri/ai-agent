"use client";

import { Card } from "../ui/card";

export default function SandEmbed() {
  return (
    <Card className="p-0 overflow-hidden rounded-xl">
      <iframe
        src="https://thisissand.com/"
        title="This Is Sand"
        className="w-full h-[620px] border-0"
        sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
        allowFullScreen
      />
    </Card>
  );
}
