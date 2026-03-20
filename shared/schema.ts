import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Users
export const users = sqliteTable("users", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

// Instagram Posts
export const instagramPosts = sqliteTable("instagram_posts", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  caption: text("caption").notNull(),
  postType: text("post_type").notNull(), // reel, carousel, story, single
  status: text("status").notNull(), // scheduled, draft, published, backlog
  scheduledDate: text("scheduled_date"),
  publishedDate: text("published_date"),
  imageUrl: text("image_url"),
  hashtags: text("hashtags"), // JSON string array
});

// Competitors
export const competitors = sqliteTable("competitors", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  platform: text("platform").notNull(), // instagram, youtube, tiktok
  handle: text("handle").notNull(),
  followers: integer("followers").default(0),
  avgEngagement: text("avg_engagement").default("0"),
  postingFrequency: text("posting_frequency").default("0/week"),
  growthTrend: text("growth_trend").default("stable"), // up, down, stable
  lastChecked: text("last_checked"),
  recentPosts: text("recent_posts"), // JSON string array
});

// News items
export const newsItems = sqliteTable("news_items", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  title: text("title").notNull(),
  source: text("source").notNull(),
  url: text("url").notNull(),
  summary: text("summary"),
  publishDate: text("publish_date").notNull(),
  topic: text("topic").notNull(), // tools, research, business, trends
  isRead: integer("is_read").default(0),
});

// Calendar events
export const calendarEvents = sqliteTable("calendar_events", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  title: text("title").notNull(),
  platform: text("platform").notNull(), // instagram, youtube, tiktok, linkedin, blog
  date: text("date").notNull(),
  status: text("status").notNull(), // scheduled, posted, draft
  color: text("color").default("#0DA532"),
  postType: text("post_type"),
});

// Schemas
export const insertUserSchema = createInsertSchema(users).pick({ username: true, password: true });
export const insertInstagramPostSchema = createInsertSchema(instagramPosts).omit({ id: true });
export const insertCompetitorSchema = createInsertSchema(competitors).omit({ id: true });
export const insertNewsItemSchema = createInsertSchema(newsItems).omit({ id: true });
export const insertCalendarEventSchema = createInsertSchema(calendarEvents).omit({ id: true });

// Types
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertInstagramPost = z.infer<typeof insertInstagramPostSchema>;
export type InstagramPost = typeof instagramPosts.$inferSelect;
export type InsertCompetitor = z.infer<typeof insertCompetitorSchema>;
export type Competitor = typeof competitors.$inferSelect;
export type InsertNewsItem = z.infer<typeof insertNewsItemSchema>;
export type NewsItem = typeof newsItems.$inferSelect;
export type InsertCalendarEvent = z.infer<typeof insertCalendarEventSchema>;
export type CalendarEvent = typeof calendarEvents.$inferSelect;
