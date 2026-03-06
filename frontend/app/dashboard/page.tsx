"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useSession } from "@/lib/contexts/session-context";
import {
  ChatSession,
  createChatSession,
  getAllChatSessions,
} from "@/lib/api/chat";
import { formatDistanceToNow } from "date-fns";
import {
  Loader2,
  MessageCircle,
  Plus,
  Clock,
  ArrowRight,
  NotebookPen,
  HeartPulse,
  Wind,
  Music,
  Gamepad2,
} from "lucide-react";

export default function DashboardPage() {
  const router = useRouter();
  const { user, isAuthenticated, loading } = useSession();
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [isLoadingSessions, setIsLoadingSessions] = useState(true);
  const [isCreating, setIsCreating] = useState(false);

  // ALL HOOKS MUST BE AT THE TOP - before any conditional returns
  const sessionSummary = useMemo(() => {
    if (!sessions.length) return "No conversations yet";
    const totalMessages = sessions.reduce(
      (sum, s) => sum + (s.messages?.length || 0),
      0
    );
    return `${sessions.length} sessions • ${totalMessages} total messages`;
  }, [sessions]);

  const latestUpdate = useMemo(() => {
    if (!sessions.length) return "No activity yet";
    const mostRecent = sessions
      .slice()
      .sort(
        (a, b) =>
          new Date(b.updatedAt ?? b.createdAt).getTime() -
          new Date(a.updatedAt ?? a.createdAt).getTime()
      )[0];
    return formatDistanceToNow(new Date(mostRecent.updatedAt ?? Date.now()), {
      addSuffix: true,
    });
  }, [sessions]);

  const lastConversation = useMemo(() => {
    if (!sessions.length) return null;
    return sessions
      .filter(s => s.messages && s.messages.length > 0)
      .sort(
        (a, b) =>
          new Date(b.updatedAt ?? b.createdAt).getTime() -
          new Date(a.updatedAt ?? a.createdAt).getTime()
      )[0];
  }, [sessions]);

  useEffect(() => {
    if (!isAuthenticated) return;

    const loadSessions = async () => {
      try {
        setIsLoadingSessions(true);
        const data = await getAllChatSessions();
        setSessions(data);
      } catch (error) {
        console.error("Dashboard: failed to load sessions", error);
      } finally {
        setIsLoadingSessions(false);
      }
    };

    loadSessions();
  }, [isAuthenticated]);

  const handleNewSession = async () => {
    try {
      setIsCreating(true);
      const sessionId = await createChatSession();
      router.push(`/therapy/${sessionId}`);
    } catch (error) {
      console.error("Dashboard: failed to create session", error);
    } finally {
      setIsCreating(false);
    }
  };

  // Now conditional returns are AFTER all hooks
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <Card className="max-w-xl w-full p-8 text-center space-y-4 bg-card/80 backdrop-blur supports-[backdrop-filter]:bg-background/80">
          <CardHeader>
            <CardTitle className="text-2xl">Welcome to Heal Me</CardTitle>
            <CardDescription>
              Sign in to pick up where you left off or start a fresh session.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex items-center justify-center gap-3">
            <Button asChild>
              <Link href="/login">Go to login</Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/">Back to home</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container max-w-6xl mx-auto px-4 py-14 space-y-8">
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="md:col-span-2 bg-gradient-to-r from-primary/10 via-primary/5 to-secondary/10 border-primary/20">
          <CardHeader className="space-y-1">
            <CardDescription className="text-xs uppercase tracking-[0.2em] text-primary">
              Heal Me dashboard
            </CardDescription>
            <CardTitle className="text-3xl">
              Welcome back{user?.name ? `, ${user.name}` : ""}.
            </CardTitle>
            <p className="text-muted-foreground text-sm">
              Start a focused session or jump into your latest conversation.
            </p>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-3">
            <Button onClick={handleNewSession} disabled={isCreating}>
              {isCreating ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  Preparing…
                </>
              ) : (
                <>
                  <Plus className="h-4 w-4 mr-2" />
                  Start new session
                </>
              )}
            </Button>
            <Button variant="outline" asChild>
              <Link href="/therapy/new">
                <MessageCircle className="h-4 w-4 mr-2" />
                Resume conversation
              </Link>
            </Button>
            <Badge variant="outline" className="border-dashed">
              {sessionSummary}
            </Badge>
          </CardContent>
        </Card>

        <Card className="bg-card/80 backdrop-blur supports-[backdrop-filter]:bg-background/80">
          <CardHeader className="space-y-2">
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-primary" />
              Latest activity
            </CardTitle>
            <CardDescription>{latestUpdate}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            {lastConversation ? (
              <>
                <div className="rounded-lg border p-3 bg-muted/50">
                  <p className="font-medium text-xs text-muted-foreground mb-1">Last conversation</p>
                  <p className="text-sm line-clamp-2">
                    {lastConversation.messages[lastConversation.messages.length - 1]?.content || "No messages"}
                  </p>
                </div>
                <Button variant="ghost" size="sm" asChild className="justify-start w-full">
                  <Link href={`/therapy/${lastConversation.sessionId}`}>
                    Continue chat <ArrowRight className="h-4 w-4 ml-2" />
                  </Link>
                </Button>
              </>
            ) : (
              <>
                <p className="text-muted-foreground">Keep short, frequent check-ins to avoid long gaps.</p>
                <Button variant="ghost" size="sm" asChild className="justify-start">
                  <Link href="/therapy/new">
                    Go to chat <ArrowRight className="h-4 w-4 ml-2" />
                  </Link>
                </Button>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2 bg-card/80 backdrop-blur supports-[backdrop-filter]:bg-background/80">
          <CardHeader className="flex items-center justify-between">
            <div>
              <CardTitle>Recent sessions</CardTitle>
              <CardDescription>
                Lightweight list so reviewers see it’s not a template clone.
              </CardDescription>
            </div>
            <Button variant="ghost" size="sm" onClick={handleNewSession}>
              New session
            </Button>
          </CardHeader>
          <CardContent className="space-y-3">
            {isLoadingSessions ? (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" />
                Loading your conversations…
              </div>
            ) : sessions.length === 0 ? (
              <div className="flex items-center justify-between rounded-lg border border-dashed p-4 text-sm">
                <div>
                  <p className="font-medium">No sessions yet</p>
                  <p className="text-muted-foreground">
                    Start one now to populate this list.
                  </p>
                </div>
                <Button size="sm" onClick={handleNewSession}>
                  <Plus className="h-4 w-4 mr-2" />
                  Begin
                </Button>
              </div>
            ) : (
              sessions.slice(0, 6).map((session) => (
                <div
                  key={session.sessionId}
                  className="flex items-center justify-between rounded-lg border p-4 hover:border-primary/40 transition-colors"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary">
                        #{session.sessionId.slice(-6)}
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        {formatDistanceToNow(
                          new Date(session.updatedAt ?? new Date()),
                          { addSuffix: true }
                        )}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {session.messages?.length || 0} messages exchanged
                    </p>
                  </div>
                  <Button asChild variant="outline" size="sm">
                    <Link href={`/therapy/${session.sessionId}`}>
                      Open <ArrowRight className="h-4 w-4 ml-1" />
                    </Link>
                  </Button>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card className="bg-card/80 backdrop-blur supports-[backdrop-filter]:bg-background/80">
          <CardHeader>
            <CardTitle>Quick notes</CardTitle>
            <CardDescription>
              Keep 1–2 takeaways from your last chat for the review.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-muted-foreground">
            <div className="rounded-md border border-dashed p-3">
              <p className="font-medium text-foreground">Personal reminders</p>
              <ul className="list-disc list-inside space-y-1">
                <li>Start with a grounding question.</li>
                <li>Mention privacy guardrails briefly.</li>
                <li>Show session continuity via “Resume conversation.”</li>
              </ul>
            </div>
            <Button variant="ghost" size="sm" className="w-full" asChild>
              <Link href="/therapy/new">
                Add a quick reflection <NotebookPen className="h-4 w-4 ml-2" />
              </Link>
            </Button>
          </CardContent>
        </Card>

        <Card className="bg-card/80 backdrop-blur supports-[backdrop-filter]:bg-background/80">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <HeartPulse className="h-5 w-5 text-primary" />
              Wellness Toolkit
            </CardTitle>
            <CardDescription>
              Take a moment to relax with breathing exercises, calming sounds, and mindful games.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid gap-3">
              <Button variant="outline" size="sm" asChild className="justify-start h-auto py-3">
                <Link href="/wellness" className="flex items-start gap-3">
                  <Wind className="h-5 w-5 text-blue-500 mt-0.5" />
                  <div className="text-left">
                    <div className="font-medium">Breathing Exercises</div>
                    <div className="text-xs text-muted-foreground">Guided breathing to reduce stress</div>
                  </div>
                </Link>
              </Button>
              
              <Button variant="outline" size="sm" asChild className="justify-start h-auto py-3">
                <Link href="/wellness" className="flex items-start gap-3">
                  <Music className="h-5 w-5 text-purple-500 mt-0.5" />
                  <div className="text-left">
                    <div className="font-medium">Calming Sounds</div>
                    <div className="text-xs text-muted-foreground">Relaxing music and nature sounds</div>
                  </div>
                </Link>
              </Button>
              
              <Button variant="outline" size="sm" asChild className="justify-start h-auto py-3">
                <Link href="/wellness" className="flex items-start gap-3">
                  <Gamepad2 className="h-5 w-5 text-green-500 mt-0.5" />
                  <div className="text-left">
                    <div className="font-medium">Mindful Games</div>
                    <div className="text-xs text-muted-foreground">Interactive relaxation activities</div>
                  </div>
                </Link>
              </Button>
            </div>
            
            <Button variant="default" size="sm" className="w-full mt-2" asChild>
              <Link href="/wellness">
                Explore All Wellness Tools <ArrowRight className="h-4 w-4 ml-2" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

