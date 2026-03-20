import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Plus, TrendingUp, TrendingDown, Minus, Trash2, ArrowUpDown, Download } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { Competitor } from "@shared/schema";

const platformBadgeColors: Record<string, string> = {
  instagram: "bg-pink-500/20 text-pink-400 border-pink-500/30",
  youtube: "bg-red-500/20 text-red-400 border-red-500/30",
  tiktok: "bg-zinc-500/20 text-zinc-300 border-zinc-500/30",
};

const trendIcons: Record<string, typeof TrendingUp> = {
  up: TrendingUp,
  down: TrendingDown,
  stable: Minus,
};

const trendColors: Record<string, string> = {
  up: "text-green-400",
  down: "text-red-400",
  stable: "text-muted-foreground",
};

type SortField = "name" | "followers" | "avgEngagement" | "postingFrequency";

export default function CompetitorsPage() {
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [platform, setPlatform] = useState("instagram");
  const [handle, setHandle] = useState("");
  const [sortField, setSortField] = useState<SortField>("followers");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");

  const { data: competitors = [], isLoading } = useQuery<Competitor[]>({
    queryKey: ["/api/competitors"],
  });

  const createMutation = useMutation({
    mutationFn: async (data: Record<string, unknown>) => {
      const res = await apiRequest("POST", "/api/competitors", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/competitors"] });
      setOpen(false);
      setName("");
      setHandle("");
      toast({ title: "Concurrent toegevoegd" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/competitors/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/competitors"] });
      toast({ title: "Concurrent verwijderd" });
    },
  });

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir(sortDir === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDir("desc");
    }
  };

  const sorted = [...competitors].sort((a, b) => {
    let aVal: number | string;
    let bVal: number | string;
    if (sortField === "followers") {
      aVal = a.followers || 0;
      bVal = b.followers || 0;
    } else if (sortField === "avgEngagement") {
      aVal = parseFloat(a.avgEngagement || "0");
      bVal = parseFloat(b.avgEngagement || "0");
    } else if (sortField === "postingFrequency") {
      aVal = parseInt(a.postingFrequency || "0");
      bVal = parseInt(b.postingFrequency || "0");
    } else {
      aVal = a.name.toLowerCase();
      bVal = b.name.toLowerCase();
    }
    if (aVal < bVal) return sortDir === "asc" ? -1 : 1;
    if (aVal > bVal) return sortDir === "asc" ? 1 : -1;
    return 0;
  });

  const handleCreate = () => {
    if (!name.trim() || !handle.trim()) return;
    createMutation.mutate({ name, platform, handle });
  };

  const handleExport = () => {
    window.open("/api/export/competitors", "_blank");
  };

  // Summary stats
  const totalCompetitors = new Set(competitors.map((c) => c.name)).size;
  const avgFollowers = competitors.length
    ? Math.round(competitors.reduce((sum, c) => sum + (c.followers || 0), 0) / competitors.length)
    : 0;

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-semibold" data-testid="text-page-title">Concurrenten</h1>
          <p className="text-sm text-muted-foreground mt-1">{totalCompetitors} concurrenten over {competitors.length} accounts</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={handleExport} data-testid="button-export-competitors">
            <Download className="w-4 h-4 mr-1.5" />
            CSV
          </Button>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button data-testid="button-add-competitor">
                <Plus className="w-4 h-4 mr-2" />
                Concurrent toevoegen
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>Concurrent toevoegen</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 mt-2">
                <Input placeholder="Naam concurrent" value={name} onChange={(e) => setName(e.target.value)} data-testid="input-competitor-name" />
                <div className="grid grid-cols-2 gap-3">
                  <Select value={platform} onValueChange={setPlatform}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="instagram">Instagram</SelectItem>
                      <SelectItem value="youtube">YouTube</SelectItem>
                      <SelectItem value="tiktok">TikTok</SelectItem>
                    </SelectContent>
                  </Select>
                  <Input placeholder="@handle" value={handle} onChange={(e) => setHandle(e.target.value)} data-testid="input-competitor-handle" />
                </div>
                <Button onClick={handleCreate} className="w-full" disabled={createMutation.isPending} data-testid="button-submit-competitor">
                  Toevoegen
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <Card className="bg-card border-card-border">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">Concurrenten</p>
            <p className="text-xl font-semibold tabular-nums">{totalCompetitors}</p>
          </CardContent>
        </Card>
        <Card className="bg-card border-card-border">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">Gem. Volgers</p>
            <p className="text-xl font-semibold tabular-nums">{avgFollowers.toLocaleString()}</p>
          </CardContent>
        </Card>
        <Card className="bg-card border-card-border">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">Platforms</p>
            <p className="text-xl font-semibold tabular-nums">{new Set(competitors.map((c) => c.platform)).size}</p>
          </CardContent>
        </Card>
        <Card className="bg-card border-card-border">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">Groeiend</p>
            <p className="text-xl font-semibold tabular-nums text-green-400">{competitors.filter((c) => c.growthTrend === "up").length}</p>
          </CardContent>
        </Card>
      </div>

      {/* Table */}
      <Card className="bg-card border-card-border">
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-8 text-center text-muted-foreground text-sm">Laden...</div>
          ) : competitors.length === 0 ? (
            <div className="p-8 text-center text-muted-foreground text-sm">
              <p>Nog geen concurrenten bijgehouden</p>
              <p className="text-xs mt-1">Klik op "Concurrent toevoegen" om te beginnen</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="cursor-pointer" onClick={() => toggleSort("name")}>
                      <div className="flex items-center gap-1">Naam <ArrowUpDown className="w-3 h-3" /></div>
                    </TableHead>
                    <TableHead>Platform</TableHead>
                    <TableHead>Handle</TableHead>
                    <TableHead className="cursor-pointer text-right" onClick={() => toggleSort("followers")}>
                      <div className="flex items-center gap-1 justify-end">Volgers <ArrowUpDown className="w-3 h-3" /></div>
                    </TableHead>
                    <TableHead className="cursor-pointer text-right" onClick={() => toggleSort("avgEngagement")}>
                      <div className="flex items-center gap-1 justify-end">Engagement <ArrowUpDown className="w-3 h-3" /></div>
                    </TableHead>
                    <TableHead className="cursor-pointer text-right" onClick={() => toggleSort("postingFrequency")}>
                      <div className="flex items-center gap-1 justify-end">Frequentie <ArrowUpDown className="w-3 h-3" /></div>
                    </TableHead>
                    <TableHead>Trend</TableHead>
                    <TableHead>Recent</TableHead>
                    <TableHead className="w-10" />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sorted.map((comp) => {
                    const TrendIcon = trendIcons[comp.growthTrend || "stable"];
                    const recentPosts: string[] = comp.recentPosts ? JSON.parse(comp.recentPosts) : [];
                    return (
                      <TableRow key={comp.id} data-testid={`row-competitor-${comp.id}`}>
                        <TableCell className="font-medium">{comp.name}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className={platformBadgeColors[comp.platform] || ""}>
                            {comp.platform}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-muted-foreground text-sm">{comp.handle}</TableCell>
                        <TableCell className="text-right tabular-nums">{(comp.followers || 0).toLocaleString()}</TableCell>
                        <TableCell className="text-right tabular-nums">{comp.avgEngagement}</TableCell>
                        <TableCell className="text-right tabular-nums">{comp.postingFrequency}</TableCell>
                        <TableCell>
                          <TrendIcon className={`w-4 h-4 ${trendColors[comp.growthTrend || "stable"]}`} />
                        </TableCell>
                        <TableCell>
                          <div className="max-w-40">
                            {recentPosts.slice(0, 2).map((p, i) => (
                              <p key={i} className="text-xs text-muted-foreground truncate">{p}</p>
                            ))}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-7 w-7 p-0 text-muted-foreground hover:text-destructive"
                            onClick={() => deleteMutation.mutate(comp.id)}
                            data-testid={`button-delete-competitor-${comp.id}`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
