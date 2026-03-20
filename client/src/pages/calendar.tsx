import { useState, useMemo } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ChevronLeft, ChevronRight, Plus, Download, CalendarDays, List } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import type { CalendarEvent } from "@shared/schema";

const platformColors: Record<string, string> = {
  instagram: "bg-pink-500/80",
  youtube: "bg-red-500/80",
  linkedin: "bg-blue-600/80",
  tiktok: "bg-zinc-700",
  blog: "bg-green-500/80",
};

const platformFilter = ["all", "instagram", "youtube", "linkedin", "tiktok", "blog"];

function getDaysInMonth(year: number, month: number) {
  return new Date(year, month + 1, 0).getDate();
}

function getFirstDayOfMonth(year: number, month: number) {
  const day = new Date(year, month, 1).getDay();
  return day === 0 ? 6 : day - 1; // Monday start
}

function getWeekStart(date: Date): Date {
  const d = new Date(date);
  const day = d.getDay();
  const diff = day === 0 ? -6 : 1 - day; // Monday start
  d.setDate(d.getDate() + diff);
  return d;
}

const monthNames = ["Januari", "Februari", "Maart", "April", "Mei", "Juni", "Juli", "Augustus", "September", "Oktober", "November", "December"];
const dayNames = ["Ma", "Di", "Wo", "Do", "Vr", "Za", "Zo"];
const dayNamesFull = ["Maandag", "Dinsdag", "Woensdag", "Donderdag", "Vrijdag", "Zaterdag", "Zondag"];

type ViewMode = "month" | "week";

export default function CalendarPage() {
  const { toast } = useToast();
  const [currentDate, setCurrentDate] = useState(new Date(2026, 2, 1)); // March 2026
  const [filter, setFilter] = useState("all");
  const [viewMode, setViewMode] = useState<ViewMode>("month");
  const [open, setOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newPlatform, setNewPlatform] = useState("instagram");
  const [newDate, setNewDate] = useState("");
  const [newStatus, setNewStatus] = useState("scheduled");

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const { data: events = [], isLoading } = useQuery<CalendarEvent[]>({
    queryKey: ["/api/calendar"],
  });

  const createMutation = useMutation({
    mutationFn: async (data: Record<string, unknown>) => {
      const res = await apiRequest("POST", "/api/calendar", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/calendar"] });
      setOpen(false);
      setNewTitle("");
      toast({ title: "Event toegevoegd" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/calendar/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/calendar"] });
      toast({ title: "Event verwijderd" });
    },
  });

  const filteredEvents = useMemo(() => {
    if (filter === "all") return events;
    return events.filter((e) => e.platform === filter);
  }, [events, filter]);

  const daysInMonth = getDaysInMonth(year, month);
  const firstDay = getFirstDayOfMonth(year, month);

  const prevPeriod = () => {
    if (viewMode === "month") {
      setCurrentDate(new Date(year, month - 1, 1));
    } else {
      const d = new Date(currentDate);
      d.setDate(d.getDate() - 7);
      setCurrentDate(d);
    }
  };

  const nextPeriod = () => {
    if (viewMode === "month") {
      setCurrentDate(new Date(year, month + 1, 1));
    } else {
      const d = new Date(currentDate);
      d.setDate(d.getDate() + 7);
      setCurrentDate(d);
    }
  };

  const goToToday = () => setCurrentDate(new Date());

  const getEventsForDay = (day: number, m?: number, y?: number) => {
    const useMonth = m ?? month;
    const useYear = y ?? year;
    const dateStr = `${useYear}-${String(useMonth + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    return filteredEvents.filter((e) => e.date === dateStr);
  };

  const getEventsForDate = (date: Date) => {
    const dateStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
    return filteredEvents.filter((e) => e.date === dateStr);
  };

  const today = new Date();
  const isToday = (day: number, m?: number, y?: number) => {
    const useMonth = m ?? month;
    const useYear = y ?? year;
    return today.getFullYear() === useYear && today.getMonth() === useMonth && today.getDate() === day;
  };

  const handleCreate = () => {
    if (!newTitle.trim() || !newDate) return;
    createMutation.mutate({
      title: newTitle,
      platform: newPlatform,
      date: newDate,
      status: newStatus,
      color: platformColors[newPlatform] ? undefined : "#0DA532",
      postType: "post",
    });
  };

  const handleExport = () => {
    window.open("/api/export/calendar", "_blank");
  };

  // Week view helpers
  const weekStart = getWeekStart(currentDate);
  const weekDays = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(weekStart);
    d.setDate(d.getDate() + i);
    return d;
  });

  const getHeaderLabel = () => {
    if (viewMode === "month") {
      return `${monthNames[month]} ${year}`;
    }
    const start = weekDays[0];
    const end = weekDays[6];
    if (start.getMonth() === end.getMonth()) {
      return `${start.getDate()} - ${end.getDate()} ${monthNames[start.getMonth()]} ${start.getFullYear()}`;
    }
    return `${start.getDate()} ${monthNames[start.getMonth()]} - ${end.getDate()} ${monthNames[end.getMonth()]} ${end.getFullYear()}`;
  };

  const statusColors: Record<string, string> = {
    posted: "text-green-400",
    scheduled: "text-blue-400",
    draft: "text-yellow-400",
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-semibold" data-testid="text-page-title">Content Kalender</h1>
          <p className="text-sm text-muted-foreground mt-1">{filteredEvents.length} events</p>
        </div>
        <div className="flex items-center gap-2">
          {/* View toggle */}
          <div className="flex rounded-md border border-border overflow-hidden">
            <button
              onClick={() => setViewMode("month")}
              className={`px-3 py-1.5 text-xs flex items-center gap-1.5 transition-colors ${viewMode === "month" ? "bg-accent text-foreground" : "text-muted-foreground hover:text-foreground"}`}
              data-testid="button-view-month"
            >
              <CalendarDays className="w-3.5 h-3.5" />
              Maand
            </button>
            <button
              onClick={() => setViewMode("week")}
              className={`px-3 py-1.5 text-xs flex items-center gap-1.5 transition-colors ${viewMode === "week" ? "bg-accent text-foreground" : "text-muted-foreground hover:text-foreground"}`}
              data-testid="button-view-week"
            >
              <List className="w-3.5 h-3.5" />
              Week
            </button>
          </div>

          <Select value={filter} onValueChange={setFilter}>
            <SelectTrigger className="w-36" data-testid="select-platform-filter">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {platformFilter.map((p) => (
                <SelectItem key={p} value={p}>{p === "all" ? "Alle platforms" : p.charAt(0).toUpperCase() + p.slice(1)}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Button variant="outline" size="sm" onClick={handleExport} data-testid="button-export-calendar">
            <Download className="w-4 h-4 mr-1.5" />
            CSV
          </Button>

          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button data-testid="button-new-event">
                <Plus className="w-4 h-4 mr-2" />
                Nieuw event
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>Nieuw kalender event</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 mt-2">
                <Input placeholder="Event titel" value={newTitle} onChange={(e) => setNewTitle(e.target.value)} data-testid="input-event-title" />
                <div className="grid grid-cols-2 gap-3">
                  <Select value={newPlatform} onValueChange={setNewPlatform}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {platformFilter.filter((p) => p !== "all").map((p) => (
                        <SelectItem key={p} value={p}>{p.charAt(0).toUpperCase() + p.slice(1)}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Select value={newStatus} onValueChange={setNewStatus}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="scheduled">Ingepland</SelectItem>
                      <SelectItem value="posted">Gepost</SelectItem>
                      <SelectItem value="draft">Concept</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <Input type="date" value={newDate} onChange={(e) => setNewDate(e.target.value)} data-testid="input-event-date" />
                <Button onClick={handleCreate} className="w-full" disabled={createMutation.isPending} data-testid="button-submit-event">
                  Event toevoegen
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <Card className="bg-card border-card-border">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" onClick={prevPeriod} data-testid="button-prev">
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <Button variant="ghost" size="sm" onClick={goToToday} className="text-xs text-muted-foreground" data-testid="button-today">
                Vandaag
              </Button>
            </div>
            <CardTitle className="text-base font-medium" data-testid="text-current-period">
              {getHeaderLabel()}
            </CardTitle>
            <Button variant="ghost" size="sm" onClick={nextPeriod} data-testid="button-next">
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent className="pt-0">
          {viewMode === "month" ? (
            <>
              {/* Day headers */}
              <div className="grid grid-cols-7 gap-px mb-1">
                {dayNames.map((d) => (
                  <div key={d} className="text-xs text-muted-foreground font-medium text-center py-2">{d}</div>
                ))}
              </div>
              {/* Calendar grid */}
              <div className="grid grid-cols-7 gap-px">
                {Array.from({ length: firstDay }).map((_, i) => (
                  <div key={`empty-${i}`} className="min-h-24 bg-background/30 rounded-md p-1" />
                ))}
                {Array.from({ length: daysInMonth }).map((_, i) => {
                  const day = i + 1;
                  const dayEvents = getEventsForDay(day);
                  return (
                    <div
                      key={day}
                      className={`min-h-24 rounded-md p-1.5 border border-transparent ${
                        isToday(day) ? "border-primary/50 bg-primary/5" : "bg-background/30 hover:bg-accent/30"
                      }`}
                      data-testid={`cell-day-${day}`}
                    >
                      <span className={`text-xs font-medium ${isToday(day) ? "text-primary" : "text-muted-foreground"}`}>
                        {day}
                      </span>
                      <div className="mt-1 space-y-0.5">
                        {dayEvents.slice(0, 3).map((event) => (
                          <div
                            key={event.id}
                            className={`text-xs px-1.5 py-0.5 rounded truncate text-white ${platformColors[event.platform] || "bg-green-500/80"}`}
                            title={event.title}
                            data-testid={`chip-event-${event.id}`}
                          >
                            {event.title}
                          </div>
                        ))}
                        {dayEvents.length > 3 && (
                          <span className="text-xs text-muted-foreground">+{dayEvents.length - 3} meer</span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          ) : (
            /* Week view */
            <div className="space-y-0">
              {weekDays.map((date, i) => {
                const dayEvents = getEventsForDate(date);
                const isTodayDate = date.getFullYear() === today.getFullYear() && date.getMonth() === today.getMonth() && date.getDate() === today.getDate();
                return (
                  <div
                    key={i}
                    className={`flex gap-4 py-3 border-b border-border last:border-0 ${isTodayDate ? "bg-primary/5 -mx-4 px-4 rounded-md" : ""}`}
                    data-testid={`week-day-${i}`}
                  >
                    <div className="w-24 flex-shrink-0">
                      <p className={`text-xs font-medium ${isTodayDate ? "text-primary" : "text-muted-foreground"}`}>
                        {dayNamesFull[i]}
                      </p>
                      <p className={`text-lg font-semibold tabular-nums ${isTodayDate ? "text-primary" : "text-foreground"}`}>
                        {date.getDate()}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {monthNames[date.getMonth()].slice(0, 3)}
                      </p>
                    </div>
                    <div className="flex-1 space-y-1.5 min-h-16">
                      {dayEvents.length === 0 ? (
                        <p className="text-xs text-muted-foreground/50 pt-2">Geen events</p>
                      ) : (
                        dayEvents.map((event) => (
                          <div
                            key={event.id}
                            className="flex items-center justify-between bg-background/50 rounded-md px-3 py-2 group"
                            data-testid={`week-event-${event.id}`}
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <div className={`w-2 h-2 rounded-full flex-shrink-0 ${platformColors[event.platform] || "bg-green-500"}`} />
                              <span className="text-sm truncate">{event.title}</span>
                              <Badge variant="outline" className="text-xs py-0 h-5 flex-shrink-0">
                                {event.platform}
                              </Badge>
                              <span className={`text-xs ${statusColors[event.status] || "text-muted-foreground"}`}>
                                {event.status === "posted" ? "Gepost" : event.status === "scheduled" ? "Ingepland" : "Concept"}
                              </span>
                            </div>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-destructive"
                              onClick={() => deleteMutation.mutate(event.id)}
                              data-testid={`button-delete-event-${event.id}`}
                            >
                              ×
                            </Button>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Legend */}
          <div className="flex flex-wrap gap-3 mt-4 pt-3 border-t border-border">
            {Object.entries(platformColors).map(([platform, color]) => (
              <div key={platform} className="flex items-center gap-1.5">
                <div className={`w-2.5 h-2.5 rounded-sm ${color}`} />
                <span className="text-xs text-muted-foreground capitalize">{platform}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
