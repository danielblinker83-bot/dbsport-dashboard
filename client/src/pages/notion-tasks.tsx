import { useState, useMemo } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ExternalLink, ArrowUpDown, CheckCircle2, Circle, Clock, Pause, Eye } from "lucide-react";

interface NotionTask {
  taak: string;
  status: string;
  categorie: string;
  prioriteit: string;
  pipelineFase: string;
  kanaal: string[];
  notities: string;
  url: string;
}

// Notion Takenboard data — synced from Notion database 839b054b7c374682b4802e0f34fa8956
const notionTasks: NotionTask[] = [
  { taak: "3 lokale SEO-pagina's aanmaken (Kralingen, Centrum, Hillegersberg)", status: "📋 To Do", categorie: "Content & SEO", prioriteit: "🔴 Hoog", pipelineFase: "Idee", kanaal: ["Website"], notities: "Eerste test van de dbsport-local-seo-page skill. 3 pagina's aanmaken.", url: "https://www.notion.so/3289c3ee21108128a093fcafbc4b7a1b" },
  { taak: "Koude outreach B2B bedrijfsfitness starten", status: "📋 To Do", categorie: "Bedrijfsvoering", prioriteit: "🔴 Hoog", pipelineFase: "", kanaal: ["E-mail"], notities: "Rotterdamse bedrijven (20-150 medewerkers) benaderen voor proeftrainingen.", url: "https://www.notion.so/3279c3ee2110812c94ecd36c1d55e77c" },
  { taak: "n8n content-workflow opzetten", status: "📋 To Do", categorie: "Website & Technisch", prioriteit: "🔴 Hoog", pipelineFase: "", kanaal: [], notities: "Automatische flow: blog publiceren → social posts genereren → plannen per kanaal.", url: "https://www.notion.so/3279c3ee211081598d9bc3b2b94400aa" },
  { taak: "PageSpeed optimalisaties doorvoeren", status: "📋 To Do", categorie: "Website & Technisch", prioriteit: "🔴 Hoog", pipelineFase: "", kanaal: ["Website"], notities: "Analyse-skill is al gebouwd. Focus op mobiel score verbeteren.", url: "https://www.notion.so/3279c3ee21108163a0f7ee8c96dc189c" },
  { taak: "Eerste blog schrijven via content-pipeline", status: "📋 To Do", categorie: "Content & SEO", prioriteit: "🔴 Hoog", pipelineFase: "Onderzoek", kanaal: ["Blog", "LinkedIn", "Instagram", "Facebook", "Google Business"], notities: "Test de volledige pipeline: onderzoek → blog → social media → Google Business post.", url: "https://www.notion.so/3279c3ee21108171a065c02e191160a9" },
  { taak: "dbsport-wordpress-beheer skill testen", status: "📋 To Do", categorie: "Website & Technisch", prioriteit: "🟡 Midden", pipelineFase: "Review", kanaal: ["Website"], notities: "Publicatie-flow testen via Pipedream/WordPress REST API.", url: "https://www.notion.so/3289c3ee21108106846ce9ac98e62d1d" },
  { taak: "dbsport-nieuwsbrief skill testen", status: "📋 To Do", categorie: "Content & SEO", prioriteit: "🟡 Midden", pipelineFase: "Review", kanaal: ["E-mail"], notities: "Moet getest worden met een echte blogpost als input.", url: "https://www.notion.so/3289c3ee211081379ad0fe070eb8c80d" },
  { taak: "SEO-audit dbsport.nl uitvoeren", status: "📋 To Do", categorie: "Content & SEO", prioriteit: "🟡 Midden", pipelineFase: "Onderzoek", kanaal: [], notities: "Technische SEO check + content gaps identificeren via Search Console data.", url: "https://www.notion.so/3279c3ee21108127b344f04769767a25" },
  { taak: "Content kalender Q2 2026 opzetten", status: "📋 To Do", categorie: "Content & SEO", prioriteit: "🟡 Midden", pipelineFase: "Idee", kanaal: [], notities: "Maandplanning met blogonderwerpen, social media posts, en Google Business updates.", url: "https://www.notion.so/3279c3ee211081379791db2fddbe5161" },
  { taak: "Nano Banana beeldprompt-skill bouwen", status: "📋 To Do", categorie: "Content & SEO", prioriteit: "🟡 Midden", pipelineFase: "Idee", kanaal: [], notities: "Skill die per blog 2-3 beeldprompts genereert voor visuals.", url: "https://www.notion.so/3279c3ee2110815ab003dc4d13f88dc6" },
  { taak: "WordPress plugins opschonen", status: "📋 To Do", categorie: "Website & Technisch", prioriteit: "🟡 Midden", pipelineFase: "", kanaal: ["Website"], notities: "Ongebruikte plugins verwijderen, updates draaien, conflicten checken.", url: "https://www.notion.so/3279c3ee211081638109fc28ed490219" },
  { taak: "Prijslijst en pakketten herzien", status: "📋 To Do", categorie: "Bedrijfsvoering", prioriteit: "🟡 Midden", pipelineFase: "", kanaal: ["Website"], notities: "PT, HYROX, duo-training, bedrijfsfitness pakketten actualiseren.", url: "https://www.notion.so/3279c3ee21108163923de218810ad592" },
  { taak: "Google Business profiel optimaliseren", status: "📋 To Do", categorie: "Bedrijfsvoering", prioriteit: "🟡 Midden", pipelineFase: "", kanaal: ["Google Business"], notities: "Foto's updaten, beschrijving aanscherpen, review-strategie opzetten.", url: "https://www.notion.so/3279c3ee211081cabcd4d2c5ad945cda" },
  { taak: "dbsport-local-seo-page skill bouwen", status: "✅ Klaar", categorie: "Content & SEO", prioriteit: "🔴 Hoog", pipelineFase: "Afgerond", kanaal: ["Website"], notities: "Gebouwd en getest. Klaar voor gebruik met dbsport-wordpress-beheer.", url: "https://www.notion.so/3289c3ee211081f38f7ffc549487657b" },
  { taak: "Onderzoeks-skill bouwen en testen", status: "✅ Klaar", categorie: "Content & SEO", prioriteit: "🔴 Hoog", pipelineFase: "Afgerond", kanaal: [], notities: "Gebouwd als 'dbsport-onderzoek' skill. Werkend en herbruikbaar.", url: "https://www.notion.so/3279c3ee211081f695b8ce2726eeaf57" },
  { taak: "Tone-of-voice checker skill maken", status: "📋 To Do", categorie: "Content & SEO", prioriteit: "🟢 Laag", pipelineFase: "Idee", kanaal: [], notities: "Computer-skill die controleert of content past bij de DB Sport merkstijl.", url: "https://www.notion.so/3279c3ee211081bab81ed5a40410f613" },
  { taak: "Facebook-groep opzetten voor DB Sport", status: "⏸️ On Hold", categorie: "Content & SEO", prioriteit: "🟢 Laag", pipelineFase: "Idee", kanaal: ["Facebook"], notities: "Geparkeerd: eerst contentmachine laten draaien.", url: "https://www.notion.so/3279c3ee2110818ba746eb0c902b7ee4" },
  { taak: "Facebook-groep content schema maken", status: "⏸️ On Hold", categorie: "Content & SEO", prioriteit: "🟢 Laag", pipelineFase: "Idee", kanaal: ["Facebook"], notities: "Geparkeerd: afhankelijk van Facebook-groep.", url: "https://www.notion.so/3279c3ee2110818c938dcbafa95b5d4b" },
  { taak: "Facebook-groep promoten via andere kanalen", status: "⏸️ On Hold", categorie: "Content & SEO", prioriteit: "🟢 Laag", pipelineFase: "", kanaal: ["Facebook", "Instagram", "LinkedIn", "Blog", "Google Business"], notities: "Geparkeerd: afhankelijk van Facebook-groep opzetten.", url: "https://www.notion.so/3279c3ee2110816ca379d6431cb792dd" },
  { taak: "Samenwerkingen in Rotterdam verkennen", status: "⏸️ On Hold", categorie: "Bedrijfsvoering", prioriteit: "🟢 Laag", pipelineFase: "", kanaal: ["E-mail", "LinkedIn"], notities: "Geparkeerd: pas relevant als eigen zichtbaarheid en contentmachine draaien.", url: "https://www.notion.so/3279c3ee211081f5aca8fa9e9dff4cc4" },
];

const statusIcons: Record<string, typeof Circle> = {
  "📋 To Do": Circle,
  "🔄 Bezig": Clock,
  "👀 Review": Eye,
  "✅ Klaar": CheckCircle2,
  "⏸️ On Hold": Pause,
};

const statusColors: Record<string, string> = {
  "📋 To Do": "text-muted-foreground",
  "🔄 Bezig": "text-yellow-400",
  "👀 Review": "text-blue-400",
  "✅ Klaar": "text-green-400",
  "⏸️ On Hold": "text-zinc-500",
};

const prioriteitColors: Record<string, string> = {
  "🔴 Hoog": "bg-red-500/20 text-red-400 border-red-500/30",
  "🟡 Midden": "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
  "🟢 Laag": "bg-green-500/20 text-green-400 border-green-500/30",
};

const categorieColors: Record<string, string> = {
  "Content & SEO": "bg-purple-500/20 text-purple-400 border-purple-500/30",
  "Website & Technisch": "bg-blue-500/20 text-blue-400 border-blue-500/30",
  "Bedrijfsvoering": "bg-amber-500/20 text-amber-400 border-amber-500/30",
};

type SortField = "taak" | "prioriteit" | "status" | "categorie";

export default function NotionTasksPage() {
  const [statusFilter, setStatusFilter] = useState("active");
  const [categorieFilter, setCategorieFilter] = useState("all");
  const [sortField, setSortField] = useState<SortField>("prioriteit");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");

  const filteredTasks = useMemo(() => {
    let tasks = notionTasks;
    if (statusFilter === "active") {
      tasks = tasks.filter(t => t.status !== "✅ Klaar" && t.status !== "⏸️ On Hold");
    } else if (statusFilter !== "all") {
      tasks = tasks.filter(t => t.status === statusFilter);
    }
    if (categorieFilter !== "all") {
      tasks = tasks.filter(t => t.categorie === categorieFilter);
    }
    return tasks;
  }, [statusFilter, categorieFilter]);

  const prioriteitOrder = { "🔴 Hoog": 0, "🟡 Midden": 1, "🟢 Laag": 2 };

  const sortedTasks = useMemo(() => {
    return [...filteredTasks].sort((a, b) => {
      let aVal: string | number;
      let bVal: string | number;
      if (sortField === "prioriteit") {
        aVal = prioriteitOrder[a.prioriteit as keyof typeof prioriteitOrder] ?? 3;
        bVal = prioriteitOrder[b.prioriteit as keyof typeof prioriteitOrder] ?? 3;
      } else {
        aVal = a[sortField].toLowerCase();
        bVal = b[sortField].toLowerCase();
      }
      if (aVal < bVal) return sortDir === "asc" ? -1 : 1;
      if (aVal > bVal) return sortDir === "asc" ? 1 : -1;
      return 0;
    });
  }, [filteredTasks, sortField, sortDir]);

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir(sortDir === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDir("asc");
    }
  };

  // Stats
  const todoCount = notionTasks.filter(t => t.status === "📋 To Do").length;
  const doneCount = notionTasks.filter(t => t.status === "✅ Klaar").length;
  const holdCount = notionTasks.filter(t => t.status === "⏸️ On Hold").length;
  const hoogCount = notionTasks.filter(t => t.prioriteit === "🔴 Hoog" && t.status !== "✅ Klaar").length;

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-semibold" data-testid="text-page-title">Notion Taken</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Gesynchroniseerd vanuit DB Sport Takenboard
          </p>
        </div>
        <a
          href="https://www.notion.so/839b054b7c374682b4802e0f34fa8956"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-sm text-primary hover:underline"
          data-testid="link-notion-board"
        >
          Open in Notion
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <Card className="bg-card border-card-border">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">To Do</p>
            <p className="text-xl font-semibold tabular-nums">{todoCount}</p>
          </CardContent>
        </Card>
        <Card className="bg-card border-card-border">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">Hoge Prioriteit</p>
            <p className="text-xl font-semibold tabular-nums text-red-400">{hoogCount}</p>
          </CardContent>
        </Card>
        <Card className="bg-card border-card-border">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">Afgerond</p>
            <p className="text-xl font-semibold tabular-nums text-green-400">{doneCount}</p>
          </CardContent>
        </Card>
        <Card className="bg-card border-card-border">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">On Hold</p>
            <p className="text-xl font-semibold tabular-nums text-zinc-500">{holdCount}</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3 mb-4">
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-40" data-testid="select-status-filter">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Alle statussen</SelectItem>
            <SelectItem value="active">Actieve taken</SelectItem>
            <SelectItem value="📋 To Do">📋 To Do</SelectItem>
            <SelectItem value="🔄 Bezig">🔄 Bezig</SelectItem>
            <SelectItem value="👀 Review">👀 Review</SelectItem>
            <SelectItem value="✅ Klaar">✅ Klaar</SelectItem>
            <SelectItem value="⏸️ On Hold">⏸️ On Hold</SelectItem>
          </SelectContent>
        </Select>
        <Select value={categorieFilter} onValueChange={setCategorieFilter}>
          <SelectTrigger className="w-48" data-testid="select-categorie-filter">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Alle categorieën</SelectItem>
            <SelectItem value="Content & SEO">Content & SEO</SelectItem>
            <SelectItem value="Website & Technisch">Website & Technisch</SelectItem>
            <SelectItem value="Bedrijfsvoering">Bedrijfsvoering</SelectItem>
          </SelectContent>
        </Select>
        <span className="text-xs text-muted-foreground ml-auto">{sortedTasks.length} taken</span>
      </div>

      {/* Table */}
      <Card className="bg-card border-card-border">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-10">Status</TableHead>
                  <TableHead className="cursor-pointer" onClick={() => toggleSort("taak")}>
                    <div className="flex items-center gap-1">Taak <ArrowUpDown className="w-3 h-3" /></div>
                  </TableHead>
                  <TableHead className="cursor-pointer" onClick={() => toggleSort("categorie")}>
                    <div className="flex items-center gap-1">Categorie <ArrowUpDown className="w-3 h-3" /></div>
                  </TableHead>
                  <TableHead className="cursor-pointer" onClick={() => toggleSort("prioriteit")}>
                    <div className="flex items-center gap-1">Prioriteit <ArrowUpDown className="w-3 h-3" /></div>
                  </TableHead>
                  <TableHead>Pipeline</TableHead>
                  <TableHead>Kanalen</TableHead>
                  <TableHead className="w-10" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {sortedTasks.map((task, i) => {
                  const StatusIcon = statusIcons[task.status] || Circle;
                  return (
                    <TableRow key={i} data-testid={`row-task-${i}`}>
                      <TableCell>
                        <StatusIcon className={`w-4 h-4 ${statusColors[task.status] || ""}`} />
                      </TableCell>
                      <TableCell>
                        <div>
                          <p className="text-sm font-medium">{task.taak}</p>
                          {task.notities && (
                            <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">{task.notities}</p>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className={categorieColors[task.categorie] || ""}>
                          {task.categorie}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className={prioriteitColors[task.prioriteit] || ""}>
                          {task.prioriteit}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {task.pipelineFase && (
                          <span className="text-xs text-muted-foreground">{task.pipelineFase}</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          {task.kanaal.slice(0, 3).map(k => (
                            <span key={k} className="text-xs bg-accent/50 px-1.5 py-0.5 rounded">{k}</span>
                          ))}
                          {task.kanaal.length > 3 && (
                            <span className="text-xs text-muted-foreground">+{task.kanaal.length - 3}</span>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <a
                          href={task.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-muted-foreground hover:text-primary transition-colors"
                          data-testid={`link-task-${i}`}
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
