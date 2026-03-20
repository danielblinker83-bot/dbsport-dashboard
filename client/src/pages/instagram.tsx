import { useState, useMemo, useCallback } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Plus,
  Image,
  Film,
  Layers,
  Clock,
  Trash2,
  Download,
  GripVertical,
  Instagram,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { InstagramPost } from "@shared/schema";
import { CONTENT_PILLARS, KANBAN_STATUSES } from "@shared/schema";
import type { ContentPillar, KanbanStatus } from "@shared/schema";
import {
  DragDropContext,
  Droppable,
  Draggable,
  type DropResult,
} from "@hello-pangea/dnd";

// ── Constants ──────────────────────────────────────────────────────────────────

const POST_TYPE_ICONS: Record<string, typeof Image> = {
  single: Image,
  carousel: Layers,
  reel: Film,
  story: Clock,
};

const POST_TYPE_LABELS: Record<string, string> = {
  single: "Single",
  carousel: "Carousel",
  reel: "Reel",
  story: "Story",
};

const COLUMN_ORDER: KanbanStatus[] = [
  "idee",
  "tekst_klaar",
  "visual_klaar",
  "ingepland",
  "gepost",
];

// ── Helpers ────────────────────────────────────────────────────────────────────

function extractHashtags(text: string): string[] {
  const matches = text.match(/#[\w\u00C0-\u024F]+/g);
  return matches ? Array.from(new Set(matches)) : [];
}

function formatDate(dateStr: string | null | undefined): string | null {
  if (!dateStr) return null;
  try {
    const d = new Date(dateStr);
    return d.toLocaleDateString("nl-NL", {
      day: "numeric",
      month: "short",
    });
  } catch {
    return dateStr;
  }
}

// ── Post Card ──────────────────────────────────────────────────────────────────

function PostCard({
  post,
  onDelete,
  index,
}: {
  post: InstagramPost;
  onDelete: (id: number) => void;
  index: number;
}) {
  const Icon = POST_TYPE_ICONS[post.postType] || Image;
  const hashtags: string[] = post.hashtags ? JSON.parse(post.hashtags) : [];
  const pillar = post.contentPillar as ContentPillar | null;
  const pillarConfig = pillar ? CONTENT_PILLARS[pillar] : null;
  const displayDate = formatDate(post.publishedDate) || formatDate(post.scheduledDate);

  return (
    <Draggable draggableId={String(post.id)} index={index}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          className={`group mb-2 ${snapshot.isDragging ? "z-50" : ""}`}
          data-testid={`card-post-${post.id}`}
        >
          <Card
            className={`bg-card border-card-border transition-colors ${
              snapshot.isDragging
                ? "border-primary/40 shadow-lg shadow-primary/5"
                : "hover:border-primary/20"
            }`}
          >
            <CardContent className="p-3">
              {/* Top row: pillar badge + drag handle + delete */}
              <div className="flex items-center justify-between gap-1.5 mb-2">
                <div className="flex items-center gap-1.5 min-w-0">
                  <div
                    {...provided.dragHandleProps}
                    className="text-muted-foreground/40 hover:text-muted-foreground cursor-grab active:cursor-grabbing shrink-0"
                    data-testid={`drag-handle-${post.id}`}
                  >
                    <GripVertical className="w-3.5 h-3.5" />
                  </div>
                  {pillarConfig && (
                    <span
                      className="inline-flex items-center rounded px-1.5 py-0.5 text-[10px] font-medium leading-none shrink-0"
                      style={{
                        backgroundColor: `${pillarConfig.color}18`,
                        color: pillarConfig.color,
                        border: `1px solid ${pillarConfig.color}30`,
                      }}
                      data-testid={`badge-pillar-${post.id}`}
                    >
                      {pillarConfig.label}
                    </span>
                  )}
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-6 w-6 p-0 text-muted-foreground/0 group-hover:text-muted-foreground hover:text-destructive shrink-0 transition-colors"
                  onClick={() => onDelete(post.id)}
                  data-testid={`button-delete-${post.id}`}
                >
                  <Trash2 className="w-3 h-3" />
                </Button>
              </div>

              {/* Image thumbnail */}
              {post.imageUrl && (
                <div className="mb-2 rounded overflow-hidden" data-testid={`img-thumbnail-${post.id}`}>
                  <img
                    src={post.imageUrl}
                    alt=""
                    className="w-full h-20 object-cover rounded"
                    loading="lazy"
                  />
                </div>
              )}

              {/* Caption */}
              <p
                className="text-sm text-foreground mb-2 line-clamp-2 leading-snug"
                data-testid={`text-caption-${post.id}`}
              >
                {post.caption}
              </p>

              {/* Hashtags */}
              {hashtags.length > 0 && (
                <div className="flex flex-wrap gap-1 mb-2" data-testid={`hashtags-${post.id}`}>
                  {hashtags.slice(0, 3).map((tag) => (
                    <span
                      key={tag}
                      className="text-[11px] text-muted-foreground"
                    >
                      {tag}
                    </span>
                  ))}
                  {hashtags.length > 3 && (
                    <span className="text-[11px] text-muted-foreground/50">
                      +{hashtags.length - 3}
                    </span>
                  )}
                </div>
              )}

              {/* Bottom row: post type + date */}
              <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                <div className="flex items-center gap-1">
                  <Icon className="w-3 h-3" />
                  <span data-testid={`text-posttype-${post.id}`}>
                    {POST_TYPE_LABELS[post.postType] || post.postType}
                  </span>
                </div>
                {displayDate && (
                  <span data-testid={`text-date-${post.id}`}>{displayDate}</span>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </Draggable>
  );
}

// ── Column ─────────────────────────────────────────────────────────────────────

function KanbanColumn({
  status,
  posts,
  onDelete,
}: {
  status: KanbanStatus;
  posts: InstagramPost[];
  onDelete: (id: number) => void;
}) {
  const config = KANBAN_STATUSES[status];
  const sorted = useMemo(
    () => [...posts].sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0)),
    [posts]
  );

  return (
    <div
      className="flex flex-col min-w-[260px] w-[260px] shrink-0"
      data-testid={`column-${status}`}
    >
      {/* Column header */}
      <div className="flex items-center gap-2 mb-3 px-1">
        <span
          className="w-2.5 h-2.5 rounded-full shrink-0"
          style={{ backgroundColor: config.color }}
          data-testid={`dot-${status}`}
        />
        <span className="text-sm font-medium text-foreground">
          {config.label}
        </span>
        <Badge
          variant="secondary"
          className="ml-auto text-[10px] px-1.5 py-0 h-5 font-medium"
          data-testid={`count-${status}`}
        >
          {posts.length}
        </Badge>
      </div>

      {/* Droppable area */}
      <Droppable droppableId={status}>
        {(provided, snapshot) => (
          <div
            ref={provided.innerRef}
            {...provided.droppableProps}
            className={`flex-1 rounded-lg p-1.5 min-h-[120px] transition-colors ${
              snapshot.isDraggingOver
                ? "bg-primary/5 border border-dashed border-primary/20"
                : "bg-transparent"
            }`}
            data-testid={`droppable-${status}`}
          >
            {sorted.map((post, idx) => (
              <PostCard
                key={post.id}
                post={post}
                onDelete={onDelete}
                index={idx}
              />
            ))}
            {provided.placeholder}
            {sorted.length === 0 && !snapshot.isDraggingOver && (
              <div className="flex flex-col items-center justify-center py-8 text-muted-foreground/40">
                <Instagram className="w-5 h-5 mb-1.5" />
                <span className="text-xs">Geen posts</span>
              </div>
            )}
          </div>
        )}
      </Droppable>
    </div>
  );
}

// ── New Post Dialog ────────────────────────────────────────────────────────────

function NewPostDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
}) {
  const { toast } = useToast();
  const [caption, setCaption] = useState("");
  const [postType, setPostType] = useState("carousel");
  const [contentPillar, setContentPillar] = useState<string>("");
  const [imageUrl, setImageUrl] = useState("");
  const [scheduledDate, setScheduledDate] = useState("");

  const createMutation = useMutation({
    mutationFn: async (data: Record<string, unknown>) => {
      const res = await apiRequest("POST", "/api/instagram", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/instagram"] });
      onOpenChange(false);
      resetForm();
      toast({ title: "Post aangemaakt" });
    },
    onError: (err: Error) => {
      toast({ title: "Fout bij aanmaken", description: err.message, variant: "destructive" });
    },
  });

  const resetForm = () => {
    setCaption("");
    setPostType("carousel");
    setContentPillar("");
    setImageUrl("");
    setScheduledDate("");
  };

  const handleSubmit = () => {
    if (!caption.trim()) {
      toast({ title: "Caption is verplicht", variant: "destructive" });
      return;
    }
    createMutation.mutate({
      caption: caption.trim(),
      postType,
      status: "idee",
      contentPillar: contentPillar || null,
      scheduledDate: scheduledDate || null,
      imageUrl: imageUrl.trim() || null,
      hashtags: JSON.stringify(extractHashtags(caption)),
      sortOrder: 0,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md" data-testid="dialog-new-post">
        <DialogHeader>
          <DialogTitle>Nieuw post idee</DialogTitle>
          <DialogDescription>
            Voeg een nieuw idee toe aan je content pipeline.
          </DialogDescription>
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
            {extractHashtags(caption).length > 0 && (
              <div className="flex flex-wrap gap-1 mt-1.5">
                {extractHashtags(caption).map((tag) => (
                  <span
                    key={tag}
                    className="text-[11px] text-primary/70 bg-primary/5 rounded px-1.5 py-0.5"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}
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
              <label className="text-sm font-medium mb-1.5 block">
                Content pillar
              </label>
              <Select value={contentPillar} onValueChange={setContentPillar}>
                <SelectTrigger data-testid="select-content-pillar">
                  <SelectValue placeholder="Kies pillar" />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(CONTENT_PILLARS).map(([key, cfg]) => (
                    <SelectItem key={key} value={key}>
                      <span className="flex items-center gap-2">
                        <span
                          className="w-2 h-2 rounded-full inline-block"
                          style={{ backgroundColor: cfg.color }}
                        />
                        {cfg.label}
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div>
            <label className="text-sm font-medium mb-1.5 block">
              Afbeelding URL
            </label>
            <Input
              placeholder="https://..."
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              data-testid="input-image-url"
            />
          </div>
          <div>
            <label className="text-sm font-medium mb-1.5 block">
              Geplande datum
            </label>
            <Input
              type="date"
              value={scheduledDate}
              onChange={(e) => setScheduledDate(e.target.value)}
              data-testid="input-scheduled-date"
            />
          </div>
          <Button
            onClick={handleSubmit}
            className="w-full"
            disabled={createMutation.isPending}
            data-testid="button-submit-post"
          >
            {createMutation.isPending ? "Opslaan..." : "Post opslaan"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// ── Filter Bar ─────────────────────────────────────────────────────────────────

function FilterBar({
  posts,
  selectedPillar,
  onPillarChange,
}: {
  posts: InstagramPost[];
  selectedPillar: string;
  onPillarChange: (v: string) => void;
}) {
  const pillarCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const p of posts) {
      if (p.contentPillar) {
        counts[p.contentPillar] = (counts[p.contentPillar] || 0) + 1;
      }
    }
    return counts;
  }, [posts]);

  return (
    <div
      className="flex items-center gap-3 flex-wrap"
      data-testid="filter-bar"
    >
      <Select value={selectedPillar} onValueChange={onPillarChange}>
        <SelectTrigger
          className="w-[180px] h-8 text-xs"
          data-testid="select-filter-pillar"
        >
          <SelectValue placeholder="Alle pillars" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Alle pillars</SelectItem>
          {Object.entries(CONTENT_PILLARS).map(([key, cfg]) => (
            <SelectItem key={key} value={key}>
              <span className="flex items-center gap-2">
                <span
                  className="w-2 h-2 rounded-full inline-block"
                  style={{ backgroundColor: cfg.color }}
                />
                {cfg.label}
              </span>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {/* Pillar stat badges */}
      <div className="flex items-center gap-1.5 flex-wrap">
        {Object.entries(CONTENT_PILLARS).map(([key, cfg]) => {
          const count = pillarCounts[key] || 0;
          if (count === 0) return null;
          return (
            <span
              key={key}
              className="inline-flex items-center gap-1 rounded px-2 py-0.5 text-[10px] font-medium"
              style={{
                backgroundColor: `${cfg.color}15`,
                color: cfg.color,
                border: `1px solid ${cfg.color}25`,
              }}
              data-testid={`stat-pillar-${key}`}
            >
              {cfg.label}
              <span className="font-semibold">{count}</span>
            </span>
          );
        })}
      </div>
    </div>
  );
}

// ── Loading Skeleton ───────────────────────────────────────────────────────────

function KanbanSkeleton() {
  return (
    <div className="flex gap-4 overflow-x-auto pb-4 pt-2">
      {COLUMN_ORDER.map((status) => (
        <div key={status} className="min-w-[260px] w-[260px] shrink-0">
          <div className="flex items-center gap-2 mb-3 px-1">
            <div className="w-2.5 h-2.5 rounded-full bg-muted animate-pulse" />
            <div className="h-4 w-20 bg-muted rounded animate-pulse" />
          </div>
          <div className="space-y-2 p-1.5">
            {[...Array(status === "idee" ? 3 : status === "gepost" ? 1 : 2)].map(
              (_, i) => (
                <Card
                  key={i}
                  className="bg-card border-card-border animate-pulse"
                >
                  <CardContent className="p-3 h-24" />
                </Card>
              )
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

// ── Main Page ──────────────────────────────────────────────────────────────────

export default function InstagramPage() {
  const { toast } = useToast();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedPillar, setSelectedPillar] = useState("all");

  // ── Queries ──
  const {
    data: posts = [],
    isLoading,
    isError,
    error,
  } = useQuery<InstagramPost[]>({
    queryKey: ["/api/instagram"],
  });

  // ── Mutations ──
  const updateStatusMutation = useMutation({
    mutationFn: async ({
      id,
      status,
      sortOrder,
    }: {
      id: number;
      status: string;
      sortOrder: number;
    }) => {
      await apiRequest("PATCH", `/api/instagram/${id}/status`, {
        status,
        sortOrder,
      });
    },
    onError: (err: Error) => {
      toast({
        title: "Fout bij verplaatsen",
        description: err.message,
        variant: "destructive",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/instagram"] });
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
    onError: (err: Error) => {
      toast({
        title: "Fout bij verwijderen",
        description: err.message,
        variant: "destructive",
      });
    },
  });

  // ── Filtered posts ──
  const filteredPosts = useMemo(() => {
    if (selectedPillar === "all") return posts;
    return posts.filter((p) => p.contentPillar === selectedPillar);
  }, [posts, selectedPillar]);

  // ── Posts grouped by column ──
  const columns = useMemo(() => {
    const map: Record<KanbanStatus, InstagramPost[]> = {
      idee: [],
      tekst_klaar: [],
      visual_klaar: [],
      ingepland: [],
      gepost: [],
    };
    for (const post of filteredPosts) {
      const status = post.status as KanbanStatus;
      if (map[status]) {
        map[status].push(post);
      }
    }
    return map;
  }, [filteredPosts]);

  // ── Drag & Drop Handler ──
  const onDragEnd = useCallback(
    (result: DropResult) => {
      const { draggableId, source, destination } = result;
      if (!destination) return;
      if (
        source.droppableId === destination.droppableId &&
        source.index === destination.index
      ) {
        return;
      }

      const postId = parseInt(draggableId, 10);
      const newStatus = destination.droppableId as KanbanStatus;
      const newSortOrder = destination.index;

      // Optimistic update
      const previousPosts = queryClient.getQueryData<InstagramPost[]>([
        "/api/instagram",
      ]);
      if (previousPosts) {
        const updated = previousPosts.map((p) => {
          if (p.id === postId) {
            return { ...p, status: newStatus, sortOrder: newSortOrder };
          }
          return p;
        });
        queryClient.setQueryData(["/api/instagram"], updated);
      }

      updateStatusMutation.mutate(
        { id: postId, status: newStatus, sortOrder: newSortOrder },
        {
          onSettled: () => {
            queryClient.invalidateQueries({ queryKey: ["/api/instagram"] });
          },
        }
      );
    },
    [updateStatusMutation]
  );

  const handleDelete = useCallback(
    (id: number) => {
      deleteMutation.mutate(id);
    },
    [deleteMutation]
  );

  // ── CSV export link ──
  const API_BASE = "__PORT_5000__".startsWith("__") ? "" : "__PORT_5000__";
  const exportUrl = `${API_BASE}/api/export/instagram`;

  // ── Render ──
  return (
    <div className="flex flex-col h-full" data-testid="page-instagram">
      {/* Header */}
      <div className="px-6 pt-5 pb-4 border-b border-border">
        <div className="flex items-start justify-between gap-4 mb-4">
          <div>
            <h1
              className="text-xl font-semibold text-foreground"
              data-testid="text-page-title"
            >
              Content Manager
            </h1>
            <p
              className="text-sm text-muted-foreground mt-0.5"
              data-testid="text-post-count"
            >
              {posts.length} posts totaal
            </p>
          </div>
          <div className="flex items-center gap-2">
            <a
              href={exportUrl}
              download
              data-testid="button-export-csv"
            >
              <Button variant="outline" size="sm" className="h-8 text-xs gap-1.5">
                <Download className="w-3.5 h-3.5" />
                CSV Export
              </Button>
            </a>
            <Button
              size="sm"
              className="h-8 text-xs gap-1.5"
              onClick={() => setDialogOpen(true)}
              data-testid="button-new-post"
            >
              <Plus className="w-3.5 h-3.5" />
              Nieuw idee
            </Button>
          </div>
        </div>

        {/* Filter bar */}
        <FilterBar
          posts={posts}
          selectedPillar={selectedPillar}
          onPillarChange={setSelectedPillar}
        />
      </div>

      {/* Kanban board */}
      <div className="flex-1 overflow-x-auto overflow-y-auto px-6 py-4">
        {isLoading ? (
          <KanbanSkeleton />
        ) : isError ? (
          <div
            className="flex flex-col items-center justify-center py-20 text-muted-foreground"
            data-testid="error-state"
          >
            <p className="text-sm mb-2">
              Fout bij het laden: {(error as Error)?.message || "Onbekende fout"}
            </p>
            <Button
              variant="outline"
              size="sm"
              onClick={() =>
                queryClient.invalidateQueries({ queryKey: ["/api/instagram"] })
              }
              data-testid="button-retry"
            >
              Opnieuw proberen
            </Button>
          </div>
        ) : (
          <DragDropContext onDragEnd={onDragEnd}>
            <div
              className="flex gap-4 min-w-max pb-4"
              data-testid="kanban-board"
            >
              {COLUMN_ORDER.map((status) => (
                <KanbanColumn
                  key={status}
                  status={status}
                  posts={columns[status]}
                  onDelete={handleDelete}
                />
              ))}
            </div>
          </DragDropContext>
        )}
      </div>

      {/* New post dialog */}
      <NewPostDialog open={dialogOpen} onOpenChange={setDialogOpen} />
    </div>
  );
}
