import {
  type User, type InsertUser, users,
  type InstagramPost, type InsertInstagramPost, instagramPosts,
  type Competitor, type InsertCompetitor, competitors,
  type NewsItem, type InsertNewsItem, newsItems,
  type CalendarEvent, type InsertCalendarEvent, calendarEvents,
} from "@shared/schema";
import { drizzle } from "drizzle-orm/better-sqlite3";
import Database from "better-sqlite3";
import { eq } from "drizzle-orm";

const sqlite = new Database("data.db");
sqlite.pragma("journal_mode = WAL");

export const db = drizzle(sqlite);

export interface IStorage {
  // Users
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  // Instagram
  getInstagramPosts(): Promise<InstagramPost[]>;
  getInstagramPostsByStatus(status: string): Promise<InstagramPost[]>;
  createInstagramPost(post: InsertInstagramPost): Promise<InstagramPost>;
  updateInstagramPost(id: number, post: Partial<InsertInstagramPost>): Promise<InstagramPost | undefined>;
  deleteInstagramPost(id: number): Promise<void>;
  // Competitors
  getCompetitors(): Promise<Competitor[]>;
  createCompetitor(competitor: InsertCompetitor): Promise<Competitor>;
  deleteCompetitor(id: number): Promise<void>;
  // News
  getNewsItems(): Promise<NewsItem[]>;
  createNewsItem(item: InsertNewsItem): Promise<NewsItem>;
  markNewsRead(id: number): Promise<void>;
  // Calendar
  getCalendarEvents(): Promise<CalendarEvent[]>;
  createCalendarEvent(event: InsertCalendarEvent): Promise<CalendarEvent>;
  deleteCalendarEvent(id: number): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  // Users
  async getUser(id: number): Promise<User | undefined> {
    return db.select().from(users).where(eq(users.id, id)).get();
  }
  async getUserByUsername(username: string): Promise<User | undefined> {
    return db.select().from(users).where(eq(users.username, username)).get();
  }
  async createUser(insertUser: InsertUser): Promise<User> {
    return db.insert(users).values(insertUser).returning().get();
  }

  // Instagram
  async getInstagramPosts(): Promise<InstagramPost[]> {
    return db.select().from(instagramPosts).all();
  }
  async getInstagramPostsByStatus(status: string): Promise<InstagramPost[]> {
    return db.select().from(instagramPosts).where(eq(instagramPosts.status, status)).all();
  }
  async createInstagramPost(post: InsertInstagramPost): Promise<InstagramPost> {
    return db.insert(instagramPosts).values(post).returning().get();
  }
  async updateInstagramPost(id: number, post: Partial<InsertInstagramPost>): Promise<InstagramPost | undefined> {
    return db.update(instagramPosts).set(post).where(eq(instagramPosts.id, id)).returning().get();
  }
  async deleteInstagramPost(id: number): Promise<void> {
    db.delete(instagramPosts).where(eq(instagramPosts.id, id)).run();
  }

  // Competitors
  async getCompetitors(): Promise<Competitor[]> {
    return db.select().from(competitors).all();
  }
  async createCompetitor(competitor: InsertCompetitor): Promise<Competitor> {
    return db.insert(competitors).values(competitor).returning().get();
  }
  async deleteCompetitor(id: number): Promise<void> {
    db.delete(competitors).where(eq(competitors.id, id)).run();
  }

  // News
  async getNewsItems(): Promise<NewsItem[]> {
    return db.select().from(newsItems).all();
  }
  async createNewsItem(item: InsertNewsItem): Promise<NewsItem> {
    return db.insert(newsItems).values(item).returning().get();
  }
  async markNewsRead(id: number): Promise<void> {
    db.update(newsItems).set({ isRead: 1 }).where(eq(newsItems.id, id)).run();
  }

  // Calendar
  async getCalendarEvents(): Promise<CalendarEvent[]> {
    return db.select().from(calendarEvents).all();
  }
  async createCalendarEvent(event: InsertCalendarEvent): Promise<CalendarEvent> {
    return db.insert(calendarEvents).values(event).returning().get();
  }
  async deleteCalendarEvent(id: number): Promise<void> {
    db.delete(calendarEvents).where(eq(calendarEvents.id, id)).run();
  }
}

export const storage = new DatabaseStorage();
