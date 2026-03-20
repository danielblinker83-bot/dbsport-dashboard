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

  // Seed endpoint for demo data
  app.post("/api/seed", async (_req, res) => {
    // Instagram posts
    const igPosts = [
      { caption: "5 tips voor betere squats 💪", postType: "carousel", status: "published", publishedDate: "2026-03-15", hashtags: JSON.stringify(["#fitness", "#squats", "#personaltrainer"]) },
      { caption: "Client spotlight: Marco's transformatie", postType: "reel", status: "published", publishedDate: "2026-03-17", hashtags: JSON.stringify(["#transformation", "#dbsport"]) },
      { caption: "HYROX Rotterdam voorbereiding", postType: "carousel", status: "scheduled", scheduledDate: "2026-03-22", hashtags: JSON.stringify(["#hyrox", "#rotterdam"]) },
      { caption: "Voeding mythes ontkracht", postType: "carousel", status: "draft", hashtags: JSON.stringify(["#nutrition", "#mythbusting"]) },
      { caption: "Boxing basics voor beginners", postType: "reel", status: "draft", hashtags: JSON.stringify(["#boxing", "#beginners"]) },
      { caption: "Duo training voordelen", postType: "single", status: "scheduled", scheduledDate: "2026-03-25", hashtags: JSON.stringify(["#duotraining", "#motivation"]) },
      { caption: "Ochtend routine van een personal trainer", postType: "story", status: "backlog", hashtags: JSON.stringify(["#morningroutine", "#trainer"]) },
      { caption: "Top 3 stretching oefeningen", postType: "carousel", status: "backlog", hashtags: JSON.stringify(["#stretching", "#flexibility"]) },
      { caption: "Small group training highlight", postType: "reel", status: "backlog", hashtags: JSON.stringify(["#smallgroup", "#teamwork"]) },
      { caption: "Waarom personal training werkt", postType: "carousel", status: "scheduled", scheduledDate: "2026-03-28", hashtags: JSON.stringify(["#personaltraining", "#results"]) },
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
      { title: "IG Reel: Client Spotlight", platform: "instagram", date: "2026-03-17", status: "posted", color: "#E1306C", postType: "reel" },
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
