import { useState, useMemo } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ExternalLink, Clock, Wrench, FlaskConical, Briefcase, TrendingUp, Check } from "lucide-react";
import type { NewsItem } from "@shared/schema";

const topicConfig: Record<string, { label: string; icon: typeof Wrench; color: string }> = {
  tools: { label: "Tools", icon: Wrench, color: "bg-blue-500/20 text-blue-400 border-blue-500/30" },
  research: { label: "Research", icon: FlaskConical, color: "bg-purple-500/20 text-purple-400 border-purple-500/30" },
  business: { label: "Business", icon: Briefcase, color: "bg-amber-500/20 text-amber-400 border-amber-500/30" },
  trends: { label: "Trends", icon: TrendingUp, color: "bg-green-500/20 text-green-400 border-green-500/30" },
};

function NewsCard({ item, onMarkRead }: { item: NewsItem; onMarkRead: (id: number) => void }) {
  const config = topicConfig[item.topic] || topicConfig.tools;
  const TopicIcon = config.icon;
  const isRead = item.isRead === 1;

  return (
    <Card
      className={`bg-card border-card-border hover:border-primary/30 transition-colors ${isRead ? "opacity-60" : ""}`}
      data-testid={`card-news-${item.id}`}
    >
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-3 mb-3">
          <Badge variant="outline" className={config.color}>
            <TopicIcon className="w-3 h-3 mr-1" />
            {config.label}
          </Badge>
          {!isRead && (
            <Button
              variant="ghost"
              size="sm"
              className="h-7 px-2 text-xs text-muted-foreground hover:text-primary"
              onClick={() => onMarkRead(item.id)}
              data-testid={`button-mark-read-${item.id}`}
            >
              <Check className="w-3 h-3 mr-1" />
              Read
            </Button>
          )}
        </div>

        <a
          href={item.url}
          target="_blank"
          rel="noopener noreferrer"
          className="group block"
        >
          <h3 className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors mb-2 leading-snug">
            {item.title}
            <ExternalLink className="w-3 h-3 inline-block ml-1.5 opacity-0 group-hover:opacity-100 transition-opacity" />
          </h3>
        </a>

        {item.summary && (
          <p className="text-sm text-muted-foreground mb-3 leading-relaxed line-clamp-2">
            {item.summary}
          </p>
        )}

        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <span className="font-medium text-foreground/70">{item.source}</span>
          <span className="flex items-center gap-1">
            <Clock className="w-3 h-3" />
            {item.publishDate}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}

export default function NewsPage() {
  const [activeTab, setActiveTab] = useState("all");

  const { data: items = [], isLoading } = useQuery<NewsItem[]>({
    queryKey: ["/api/news"],
  });

  const markReadMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("PATCH", `/api/news/${id}/read`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/news"] });
    },
  });

  const filteredItems = useMemo(() => {
    if (activeTab === "all") return items;
    return items.filter((item) => item.topic === activeTab);
  }, [items, activeTab]);

  // Sort by date descending
  const sortedItems = useMemo(() => {
    return [...filteredItems].sort((a, b) => new Date(b.publishDate).getTime() - new Date(a.publishDate).getTime());
  }, [filteredItems]);

  const unreadCount = items.filter((i) => i.isRead !== 1).length;

  const tabs = [
    { value: "all", label: "All", count: items.length },
    { value: "tools", label: "Tools", count: items.filter((i) => i.topic === "tools").length },
    { value: "research", label: "Research", count: items.filter((i) => i.topic === "research").length },
    { value: "business", label: "Business", count: items.filter((i) => i.topic === "business").length },
  ];

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-semibold" data-testid="text-page-title">News Feed</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Fitness & personal training industry news
            {unreadCount > 0 && (
              <span className="ml-2 text-primary">{unreadCount} unread</span>
            )}
          </p>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="mb-4">
          {tabs.map((tab) => (
            <TabsTrigger key={tab.value} value={tab.value} data-testid={`tab-${tab.value}`}>
              {tab.label}
              <span className="text-xs opacity-60 ml-1">{tab.count}</span>
            </TabsTrigger>
          ))}
        </TabsList>

        {isLoading ? (
          <div className="space-y-4">
            {[...Array(4)].map((_, i) => (
              <Card key={i} className="bg-card border-card-border animate-pulse">
                <CardContent className="p-5 h-28" />
              </Card>
            ))}
          </div>
        ) : sortedItems.length === 0 ? (
          <div className="text-center py-16 text-muted-foreground">
            <p className="text-sm">No news items found</p>
          </div>
        ) : (
          <div className="space-y-3">
            {sortedItems.map((item) => (
              <NewsCard key={item.id} item={item} onMarkRead={(id) => markReadMutation.mutate(id)} />
            ))}
          </div>
        )}
      </Tabs>
    </div>
  );
}
