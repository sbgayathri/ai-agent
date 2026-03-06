"use client";

import { motion } from "framer-motion";
import { Card } from "@/components/ui/card";
import { Heart, Target, Sparkles } from "lucide-react";

export default function AboutPage() {
  return (
    <div className="container mx-auto px-4 py-24">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-center max-w-3xl mx-auto space-y-4"
      >
        <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-primary/80 bg-clip-text text-transparent">
          About Heal Me
        </h1>
        <p className="text-lg text-muted-foreground">
          Heal Me is a focused space for calm conversations and practical
          coping tools. This page is intentionally minimal for the current
          review—core details live in the product experience itself.
        </p>
        <div className="flex justify-center">
          <Card className="p-6 w-full md:w-2/3 bg-card/60 backdrop-blur supports-[backdrop-filter]:bg-background/70">
            <h3 className="text-xl font-semibold mb-2">What to know</h3>
            <ul className="text-left list-disc list-inside text-muted-foreground space-y-2">
              <li>No marketing fluff—just a grounded demo experience.</li>
              <li>Private-by-default conversations with a gentle tone.</li>
              <li>Quick access to sessions via the dashboard and chat.</li>
            </ul>
          </Card>
        </div>
      </motion.div>
    </div>
  );
}
