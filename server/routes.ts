import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertInstagramPostSchema, insertCompetitorSchema, insertNewsItemSchema, insertCalendarEventSchema } from "@shared/schema";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  // Instagram Posts
  app.get("/api/instagram", async (_req, res) => {
    const posts = await storage.getInstagramPosts();
    res.json(posts);
  });

  app.get("/api/instagram/:status", async (req, res) => {
    const posts = await storage.getInstagramPostsByStatus(req.params.status);
    res.json(posts);
  });

  app.post("/api/instagram", async (req, res) => {
    const parsed = insertInstagramPostSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.message });
    const post = await storage.createInstagramPost(parsed.data);
    res.json(post);
  });

  app.patch("/api/instagram/:id", async (req, res) => {
    const id = parseInt(req.params.id);
    const post = await storage.updateInstagramPost(id, req.body);
    if (!post) return res.status(404).json({ error: "Not found" });
    res.json(post);
  });

  app.patch("/api/instagram/:id/status", async (req, res) => {
    const id = parseInt(req.params.id);
    const { status, sortOrder } = req.body;
    const post = await storage.updateInstagramPost(id, { status, sortOrder });
    if (!post) return res.status(404).json({ error: "Not found" });
    res.json(post);
  });

  app.delete("/api/instagram/:id", async (req, res) => {
    await storage.deleteInstagramPost(parseInt(req.params.id));
    res.json({ ok: true });
  });

  // Competitors
  app.get("/api/competitors", async (_req, res) => {
    const comps = await storage.getCompetitors();
    res.json(comps);
  });

  app.post("/api/competitors", async (req, res) => {
    const parsed = insertCompetitorSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.message });
    const comp = await storage.createCompetitor(parsed.data);
    res.json(comp);
  });

  app.delete("/api/competitors/:id", async (req, res) => {
    await storage.deleteCompetitor(parseInt(req.params.id));
    res.json({ ok: true });
  });

  // News
  app.get("/api/news", async (_req, res) => {
    const items = await storage.getNewsItems();
    res.json(items);
  });

  app.post("/api/news", async (req, res) => {
    const parsed = insertNewsItemSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.message });
    const item = await storage.createNewsItem(parsed.data);
    res.json(item);
  });

  app.patch("/api/news/:id/read", async (req, res) => {
    await storage.markNewsRead(parseInt(req.params.id));
    res.json({ ok: true });
  });

  // Calendar
  app.get("/api/calendar", async (_req, res) => {
    const events = await storage.getCalendarEvents();
    res.json(events);
  });

  app.post("/api/calendar", async (req, res) => {
    const parsed = insertCalendarEventSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.message });
    const event = await storage.createCalendarEvent(parsed.data);
    res.json(event);
  });

  app.delete("/api/calendar/:id", async (req, res) => {
    await storage.deleteCalendarEvent(parseInt(req.params.id));
    res.json({ ok: true });
  });

  // CSV Export endpoint
  app.get("/api/export/:type", async (req, res) => {
    const { type } = req.params;
    let rows: Record<string, unknown>[] = [];
    let filename = "export.csv";

    if (type === "instagram") {
      const posts = await storage.getInstagramPosts();
      rows = posts.map(p => ({
        ID: p.id,
        Caption: p.caption,
        Type: p.postType,
        Status: p.status,
        Pillar: p.contentPillar || "",
        "Scheduled Date": p.scheduledDate || "",
        "Published Date": p.publishedDate || "",
        Hashtags: p.hashtags ? JSON.parse(p.hashtags).join(", ") : "",
      }));
      filename = "instagram-posts.csv";
    } else if (type === "competitors") {
      const comps = await storage.getCompetitors();
      rows = comps.map(c => ({
        Naam: c.name,
        Platform: c.platform,
        Handle: c.handle,
        Followers: c.followers,
        Engagement: c.avgEngagement,
        Frequentie: c.postingFrequency,
        Trend: c.growthTrend,
      }));
      filename = "competitors.csv";
    } else if (type === "calendar") {
      const events = await storage.getCalendarEvents();
      rows = events.map(e => ({
        Titel: e.title,
        Platform: e.platform,
        Datum: e.date,
        Status: e.status,
        Type: e.postType,
      }));
      filename = "content-calendar.csv";
    } else {
      return res.status(400).json({ error: "Unknown export type" });
    }

    if (rows.length === 0) {
      return res.status(404).json({ error: "No data" });
    }

    const headers = Object.keys(rows[0]);
    const csvLines = [
      headers.join(","),
      ...rows.map(row =>
        headers.map(h => {
          const val = String(row[h] ?? "");
          return val.includes(",") || val.includes('"') || val.includes("\n")
            ? `"${val.replace(/"/g, '""')}"`
            : val;
        }).join(",")
      ),
    ];

    res.setHeader("Content-Type", "text/csv");
    res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
    res.send(csvLines.join("\n"));
  });

  // Seed endpoint for demo data
  app.post("/api/seed", async (_req, res) => {
    // Instagram posts with content pillars and kanban statuses
    const igPosts = [
      { caption: "5 tips voor betere squats 💪 Veel mensen maken dezelfde fouten bij squats. Hier zijn mijn top 5 tips voor een betere techniek.", postType: "carousel", status: "gepost", contentPillar: "expertise", publishedDate: "2026-03-15", hashtags: JSON.stringify(["#fitness", "#squats", "#personaltrainer", "#rotterdam"]), sortOrder: 0 },
      { caption: "Geen zin om te trainen? Dat heb ik ook weleens. Maar hier is waarom je toch moet gaan...", postType: "reel", status: "gepost", contentPillar: "motivatie", publishedDate: "2026-03-17", hashtags: JSON.stringify(["#motivatie", "#training", "#dbsport"]), sortOrder: 1 },
      { caption: "HYROX Rotterdam voorbereiding — 8-weeks trainingsplan voor beginners", postType: "carousel", status: "ingepland", contentPillar: "expertise", scheduledDate: "2026-03-22", hashtags: JSON.stringify(["#hyrox", "#rotterdam", "#trainingsplan"]), sortOrder: 0 },
      { caption: "Duo training: samen trainen is 2x zo effectief. Neem je vriend(in) mee!", postType: "single", status: "ingepland", contentPillar: "aanbod", scheduledDate: "2026-03-25", hashtags: JSON.stringify(["#duotraining", "#motivation", "#dbsport"]), sortOrder: 1 },
      { caption: "Voeding mythes ontkracht — deel 1: Koolhydraten zijn niet de vijand", postType: "carousel", status: "visual_klaar", contentPillar: "expertise", hashtags: JSON.stringify(["#nutrition", "#mythbusting", "#gezondeten"]), sortOrder: 0 },
      { caption: "Boxing basics voor beginners. 3 simpele combinaties die iedereen kan leren.", postType: "reel", status: "tekst_klaar", contentPillar: "expertise", hashtags: JSON.stringify(["#boxing", "#beginners", "#workout"]), sortOrder: 0 },
      { caption: "Zo ziet een typische ochtend eruit als personal trainer in Rotterdam", postType: "reel", status: "tekst_klaar", contentPillar: "behind_the_scenes", hashtags: JSON.stringify(["#morningroutine", "#personaltrainer", "#rotterdam"]), sortOrder: 1 },
      { caption: "Top 3 stretching oefeningen die je elke dag zou moeten doen", postType: "carousel", status: "idee", contentPillar: "expertise", hashtags: JSON.stringify(["#stretching", "#flexibility", "#recovery"]), sortOrder: 0 },
      { caption: "Small group training highlight — de sfeer van teamwork", postType: "reel", status: "idee", contentPillar: "aanbod", hashtags: JSON.stringify(["#smallgroup", "#teamwork", "#dbsport"]), sortOrder: 1 },
      { caption: "Waarom ik personal trainer ben geworden — mijn verhaal", postType: "carousel", status: "idee", contentPillar: "persoonlijk", hashtags: JSON.stringify(["#personaltraining", "#mijnverhaal", "#dbsport"]), sortOrder: 2 },
      { caption: "3 fouten die ik maakte als beginnend trainer (en wat jij ervan kunt leren)", postType: "reel", status: "idee", contentPillar: "persoonlijk", hashtags: JSON.stringify(["#fouten", "#groei", "#personaltrainer"]), sortOrder: 3 },
      { caption: "De beste warming-up voor krachttraining (die bijna niemand doet)", postType: "carousel", status: "visual_klaar", contentPillar: "expertise", hashtags: JSON.stringify(["#warmup", "#krachttraining", "#tips"]), sortOrder: 1 },
    ];
    for (const p of igPosts) await storage.createInstagramPost(p);

    // Competitors
    const comps = [
      { name: "FitLounge Rotterdam", platform: "instagram", handle: "@fitloungerotterdam", followers: 4200, avgEngagement: "3.2%", postingFrequency: "4/week", growthTrend: "up", lastChecked: "2026-03-20", recentPosts: JSON.stringify(["Nieuwe groepslessen", "Zomer body prep"]) },
      { name: "Motifaith Fitness", platform: "instagram", handle: "@motifaithfitness", followers: 8900, avgEngagement: "2.8%", postingFrequency: "5/week", growthTrend: "up", lastChecked: "2026-03-20", recentPosts: JSON.stringify(["Personal training promo", "Client results"]) },
      { name: "Body Balance", platform: "instagram", handle: "@bodybalancertm", followers: 3100, avgEngagement: "4.1%", postingFrequency: "3/week", growthTrend: "stable", lastChecked: "2026-03-20", recentPosts: JSON.stringify(["Yoga class", "Mindful movement"]) },
      { name: "RDAM GYM", platform: "instagram", handle: "@rdamgym", followers: 12500, avgEngagement: "2.1%", postingFrequency: "6/week", growthTrend: "up", lastChecked: "2026-03-20", recentPosts: JSON.stringify(["Facility tour", "New equipment"]) },
      { name: "Compound Gym", platform: "youtube", handle: "@compoundgym", followers: 2800, avgEngagement: "5.5%", postingFrequency: "2/week", growthTrend: "up", lastChecked: "2026-03-20", recentPosts: JSON.stringify(["Full body workout", "Nutrition tips"]) },
      { name: "FitLounge Rotterdam", platform: "youtube", handle: "@fitloungerotterdam", followers: 950, avgEngagement: "6.2%", postingFrequency: "1/week", growthTrend: "stable", lastChecked: "2026-03-20", recentPosts: JSON.stringify(["Gym tour", "Member stories"]) },
    ];
    for (const c of comps) await storage.createCompetitor(c);

    // News
    const news = [
      { title: "AI-Powered Workout Plans Are Changing Personal Training", source: "Fitness Business Weekly", url: "https://example.com/ai-pt", summary: "AI tools are enabling personal trainers to create more personalized workout plans at scale.", publishDate: "2026-03-19", topic: "tools" },
      { title: "New Study: HIIT vs Steady-State for Fat Loss", source: "Journal of Sports Science", url: "https://example.com/hiit-study", summary: "Latest research compares the effectiveness of HIIT and steady-state cardio for body composition.", publishDate: "2026-03-18", topic: "research" },
      { title: "Instagram Algorithm Update March 2026", source: "Social Media Today", url: "https://example.com/ig-algo", summary: "Instagram's latest algorithm changes prioritize original content and creator collaborations.", publishDate: "2026-03-17", topic: "tools" },
      { title: "Rotterdam Fitness Market Growing 12% YoY", source: "NL Business Times", url: "https://example.com/rtm-fitness", summary: "The Rotterdam fitness sector continues strong growth, driven by boutique studios and personal training.", publishDate: "2026-03-16", topic: "business" },
      { title: "Protein Timing: What New Research Says", source: "Examine.com", url: "https://example.com/protein-timing", summary: "Updated meta-analysis shows protein timing matters less than total daily intake for most goals.", publishDate: "2026-03-15", topic: "research" },
      { title: "TikTok for Fitness Professionals: 2026 Guide", source: "Creator Economy Report", url: "https://example.com/tiktok-fitness", summary: "How fitness professionals can leverage TikTok's growing audience for client acquisition.", publishDate: "2026-03-14", topic: "business" },
      { title: "Wearable Tech Trends: Recovery Monitoring", source: "Tech Fitness Review", url: "https://example.com/wearables", summary: "New wearable devices focus on recovery metrics, sleep optimization, and HRV tracking.", publishDate: "2026-03-13", topic: "tools" },
      { title: "HYROX Competition Calendar 2026 Released", source: "HYROX Official", url: "https://example.com/hyrox-2026", summary: "Full 2026 HYROX race calendar with Rotterdam event confirmed for April.", publishDate: "2026-03-12", topic: "business" },
    ];
    for (const n of news) await storage.createNewsItem(n);

    // Calendar
    const cal = [
      { title: "IG Carousel: Squat Tips", platform: "instagram", date: "2026-03-15", status: "posted", color: "#E1306C", postType: "carousel" },
      { title: "YT Video: HYROX Prep", platform: "youtube", date: "2026-03-16", status: "posted", color: "#FF0000", postType: "video" },
      { title: "IG Reel: Motivatie", platform: "instagram", date: "2026-03-17", status: "posted", color: "#E1306C", postType: "reel" },
      { title: "Blog: Fitness Mythes", platform: "blog", date: "2026-03-18", status: "posted", color: "#0DA532", postType: "article" },
      { title: "IG Carousel: HYROX Prep", platform: "instagram", date: "2026-03-22", status: "scheduled", color: "#E1306C", postType: "carousel" },
      { title: "LinkedIn: Training Tips", platform: "linkedin", date: "2026-03-23", status: "scheduled", color: "#0077B5", postType: "post" },
      { title: "IG: Duo Training", platform: "instagram", date: "2026-03-25", status: "scheduled", color: "#E1306C", postType: "single" },
      { title: "YT Short: Boxing Basics", platform: "youtube", date: "2026-03-26", status: "scheduled", color: "#FF0000", postType: "short" },
      { title: "IG Carousel: PT Werkt", platform: "instagram", date: "2026-03-28", status: "scheduled", color: "#E1306C", postType: "carousel" },
      { title: "Blog: Voeding Guide", platform: "blog", date: "2026-03-30", status: "draft", color: "#0DA532", postType: "article" },
      { title: "IG Story: Behind the Scenes", platform: "instagram", date: "2026-03-20", status: "scheduled", color: "#E1306C", postType: "story" },
      { title: "TikTok: Quick Stretch", platform: "tiktok", date: "2026-03-21", status: "draft", color: "#000000", postType: "short" },
    ];
    for (const c of cal) await storage.createCalendarEvent(c);

    res.json({ ok: true, message: "Seed data created" });
  });

  return httpServer;
}
