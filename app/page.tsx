"use client";
import { useState, useEffect } from "react";
import TokenSetup from "./components/TokenSetup";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Loader2, Headphones, ExternalLink, ArrowRight, Phone } from "lucide-react";

export default function Home() {
  const [token, setToken] = useState<string | null>(null);
  const [phoneNumber, setPhoneNumber] = useState<string | null>(null);
  const [feed, setFeed] = useState<any>(null);
  const [summaries, setSummaries] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const [isFetchingFeed, setIsFetchingFeed] = useState(false);
  const [isSummarizing, setIsSummarizing] = useState(false);

  const [isCalling, setIsCalling] = useState(false);

  const startDevSync = async () => {
    if (!token || !phoneNumber) {
      setError("Please provide a token and your phone number");
      return;
    }

    setError(null);
    setFeed(null);
    setSummaries(null);
    setIsFetchingFeed(true);

    try {
      const response = await fetch("/api/feed", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || "Failed to fetch feed");
      }

      const data = await response.json();
      setFeed(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsFetchingFeed(false);
    }
  };
  const getSummaries = async () => {
    if (!feed?.data) return;

    setError(null);
    setIsSummarizing(true);

    try {
      // Grab top 5 articles
      const articles = feed.data.slice(0, 5);
      const response = await fetch("/api/summarize", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ articles }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || "Failed to generate summaries");
      }

      const data = await response.json();
      setSummaries(data.summaries);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsSummarizing(false);
    }
  };

  useEffect(() => {
    if (feed) {
      getSummaries();
    }
  }, [feed]);

  const initiateCall = async () => {
    if (!summaries || !phoneNumber) return;
    
    setIsCalling(true);
    setError(null);
    try {
      const response = await fetch("/api/call/schedule", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phoneNumber, summaries }),
      });

      if (!response.ok) {
        throw new Error("Failed to schedule the call. Check Twilio credentials.");
      }
      
      alert("Call scheduled! Your phone should ring shortly.");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsCalling(false);
    }
  };

  return (
    <main className="min-h-screen bg-neutral-50 dark:bg-neutral-950 p-6 md:p-12 font-sans">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center space-y-4">
          <div className="inline-flex items-center justify-center p-3 bg-primary/10 rounded-full mb-2">
            <Headphones className="w-8 h-8 text-primary" />
          </div>
          <h1 className="text-4xl font-extrabold tracking-tight lg:text-5xl">
            DevSync
          </h1>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Your personalized daily.dev digest. We fetch your feed and use AI to
            create a concise, voice-optimized summary you can listen to on the
            go.
          </p>
        </div>

        {/* Input & Action */}
        {!summaries && !isSummarizing && !isFetchingFeed && (
          <div className="flex flex-col items-center space-y-6 animate-in fade-in zoom-in duration-500">
            <TokenSetup setToken={setToken} setPhoneNumber={setPhoneNumber} />
            <Button 
              onClick={startDevSync} 
              size="lg" 
              className="px-8"
              disabled={!token || !phoneNumber || isFetchingFeed}
            >
              Generate Daily Digest <ArrowRight className="ml-2 w-4 h-4" />
            </Button>
            {error && <p className="text-destructive font-medium">{error}</p>}
          </div>
        )}

        {/* Loading States */}
        {(isFetchingFeed || isSummarizing) && (
          <div className="space-y-6 max-w-2xl mx-auto mt-12 animate-in fade-in duration-300">
            <div className="flex items-center justify-center space-x-3 text-muted-foreground mb-8">
              <Loader2 className="w-5 h-5 animate-spin text-primary" />
              <p className="font-medium">
                {isFetchingFeed
                  ? "Fetching your personalized feed from daily.dev..."
                  : "Analyzing articles and generating your voice digest..."}
              </p>
            </div>

            {[1, 2, 3].map((i) => (
              <Card key={i} className="overflow-hidden">
                <CardHeader className="pb-4">
                  <Skeleton className="h-6 w-3/4 mb-2" />
                  <Skeleton className="h-4 w-1/4" />
                </CardHeader>
                <CardContent className="space-y-2">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-4/5" />
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Results / Summaries */}
        {summaries && !isSummarizing && (
          <div className="space-y-8 animate-in slide-in-from-bottom-8 duration-700">
            <div className="flex items-center justify-between border-b pb-4">
              <h2 className="text-2xl font-semibold tracking-tight">
                Today's Voice Digest
              </h2>
              <Badge variant="secondary" className="px-3 py-1 text-sm">
                {summaries.length} Articles Processed
              </Badge>
            </div>

            <div className="grid gap-6">
              {summaries.map((item: any, idx: number) => (
                <Card
                  key={item.id || idx}
                  className="shadow-sm hover:shadow-md transition-shadow"
                >
                  <CardHeader>
                    <div className="flex justify-between items-start gap-4">
                      <CardTitle className="text-xl leading-tight">
                        {item.title}
                      </CardTitle>
                      {item.url && (
                        <a
                          href={item.url}
                          target="_blank"
                          rel="noreferrer"
                          className="text-muted-foreground hover:text-primary transition-colors flex-shrink-0"
                          title="Read original article"
                        >
                          <ExternalLink className="w-5 h-5" />
                        </a>
                      )}
                    </div>
                    {item.tags && item.tags.length > 0 && (
                      <div className="flex flex-wrap gap-2 mt-3">
                        {item.tags.slice(0, 4).map((tag: string) => (
                          <Badge
                            key={tag}
                            variant="outline"
                            className="bg-primary/5 text-xs font-normal"
                          >
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </CardHeader>
                  <CardContent>
                    <div className="bg-muted/40 p-4 rounded-lg border-l-4 border-primary/60 text-foreground leading-relaxed">
                      {item.summary}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            <div className="flex justify-center pt-8 pb-12 gap-4">
              <Button onClick={initiateCall} disabled={isCalling} size="lg">
                {isCalling ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Phone className="w-4 h-4 mr-2" />}
                {isCalling ? "Calling..." : "Call Me Now"}
              </Button>
              <Button variant="outline" size="lg" onClick={() => {
                setSummaries(null);
                setFeed(null);
              }}>
                Start Over
              </Button>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
