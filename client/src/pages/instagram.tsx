import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Plus, Image, Film, Layers, Clock, FileText, Archive, Send, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { InstagramPost } from "@shared/schema";

const postTypeIcons: Record<string, typeof Image> = {
  single: Image,
  carousel: Layers,
  reel: Film,
  story: Clock,
};

const statusColors: Record<string, string> = {
  published: "bg-green-600/20 text-green-400 border-green-600/30",
  scheduled: "bg-blue-600/20 text-blue-400 border-blue-600/30",
  draft: "bg-yellow-600/20 text-yellow-400 border-yellow-600/30",
  backlog: "bg-zinc-600/20 text-zinc-400 border-zinc-600/30",
};

function PostCard({ post, onDelete }: { post: InstagramPost; onDelete: (id: number) => void }) {
  const Icon = postTypeIcons[post.postType] || Image;
  const hashtags: string[] = post.hashtags ? JSON.parse(post.hashtags) : [];

  return (
    <Card className="bg-card border-card-border hover:border-primary/30 transition-colors" data-testid={`card-post-${post.id}`}>
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-md bg-accent flex items-center justify-center">
              <Icon className="w-4 h-4 text-muted-foreground" />
            </div>
            <Badge variant="outline" className={statusColors[post.status]}>
              {post.status}
            </Badge>
          </div>
          <Button variant="ghost" size="sm" className="h-7 w-7 p-0 text-muted-foreground hover:text-destructive" onClick={() => onDelete(post.id)} data-testid={`button-delete-${post.id}`}>
            <Trash2 className="w-3.5 h-3.5" />
          </Button>
        </div>
        <p className="text-sm text-foreground mb-2 line-clamp-2">{post.caption}</p>
        <div className="flex flex-wrap gap-1 mb-2">
          {hashtags.slice(0, 3).map((tag) => (
            <span key={tag} className="text-xs text-primary/70">{tag}</span>
          ))}
        </div>
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span className="capitalize">{post.postType}</span>
          {post.scheduledDate && <span>{post.scheduledDate}</span>}
          {post.publishedDate && <span>{post.publishedDate}</span>}
        </div>
      </CardContent>
    </Card>
  );
}

export default function InstagramPage() {
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [caption, setCaption] = useState("");
  const [postType, setPostType] = useState("carousel");
  const [status, setStatus] = useState("draft");
  const [scheduledDate, setScheduledDate] = useState("");

  const { data: posts = [], isLoading } = useQuery<InstagramPost[]>({
    queryKey: ["/api/instagram"],
  });

  const createMutation = useMutation({
    mutationFn: async (data: Record<string, unknown>) => {
      const res = await apiRequest("POST", "/api/instagram", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/instagram"] });
      setOpen(false);
      setCaption("");
      setPostType("carousel");
      setStatus("draft");
      setScheduledDate("");
      toast({ title: "Post aangemaakt" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/instagram/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/instagram"] });
      toast({ title: "Post verwijderd" });
    },
  });

  const handleSubmit = () => {
    if (!caption.trim()) return;
    createMutation.mutate({
      caption,
      postType,
      status,
      scheduledDate: scheduledDate || null,
      hashtags: JSON.stringify(caption.match(/#\w+/g) || []),
    });
  };

  const filterByStatus = (s: string) => posts.filter((p) => p.status === s);

  const tabItems = [
    { value: "scheduled", label: "Scheduled", icon: Clock, count: filterByStatus("scheduled").length },
    { value: "draft", label: "Drafts", icon: FileText, count: filterByStatus("draft").length },
    { value: "published", label: "Published", icon: Send, count: filterByStatus("published").length },
    { value: "backlog", label: "Backlog", icon: Archive, count: filterByStatus("backlog").length },
  ];

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-semibold" data-testid="text-page-title">Instagram Manager</h1>
          <p className="text-sm text-muted-foreground mt-1">{posts.length} posts totaal</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-new-post">
              <Plus className="w-4 h-4 mr-2" />
              Nieuw idee
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Nieuw post idee</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 mt-2">
              <div>
                <label className="text-sm font-medium mb-1.5 block">Caption</label>
                <Textarea
                  placeholder="Schrijf je caption... Gebruik #hashtags"
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                  rows={3}
                  data-testid="input-caption"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Type</label>
                  <Select value={postType} onValueChange={setPostType}>
                    <SelectTrigger data-testid="select-post-type">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="carousel">Carousel</SelectItem>
                      <SelectItem value="reel">Reel</SelectItem>
                      <SelectItem value="single">Single</SelectItem>
                      <SelectItem value="story">Story</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Status</label>
                  <Select value={status} onValueChange={setStatus}>
                    <SelectTrigger data-testid="select-status">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="draft">Draft</SelectItem>
                      <SelectItem value="scheduled">Scheduled</SelectItem>
                      <SelectItem value="backlog">Backlog</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div>
                <label className="text-sm font-medium mb-1.5 block">Scheduled Date</label>
                <Input
                  type="date"
                  value={scheduledDate}
                  onChange={(e) => setScheduledDate(e.target.value)}
                  data-testid="input-scheduled-date"
                />
              </div>
              <Button onClick={handleSubmit} className="w-full" disabled={createMutation.isPending} data-testid="button-submit-post">
                {createMutation.isPending ? "Opslaan..." : "Post opslaan"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <Card key={i} className="bg-card border-card-border animate-pulse">
              <CardContent className="p-4 h-32" />
            </Card>
          ))}
        </div>
      ) : (
        <Tabs defaultValue="scheduled">
          <TabsList className="mb-4">
            {tabItems.map((tab) => (
              <TabsTrigger key={tab.value} value={tab.value} className="gap-2" data-testid={`tab-${tab.value}`}>
                <tab.icon className="w-3.5 h-3.5" />
                {tab.label}
                <span className="text-xs opacity-60">{tab.count}</span>
              </TabsTrigger>
            ))}
          </TabsList>
          {tabItems.map((tab) => (
            <TabsContent key={tab.value} value={tab.value}>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filterByStatus(tab.value).map((post) => (
                  <PostCard key={post.id} post={post} onDelete={(id) => deleteMutation.mutate(id)} />
                ))}
                {filterByStatus(tab.value).length === 0 && (
                  <div className="col-span-full text-center py-12 text-muted-foreground">
                    <tab.icon className="w-8 h-8 mx-auto mb-2 opacity-40" />
                    <p className="text-sm">Geen {tab.label.toLowerCase()} posts</p>
                  </div>
                )}
              </div>
            </TabsContent>
          ))}
        </Tabs>
      )}
    </div>
  );
}
