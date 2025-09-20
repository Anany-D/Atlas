import { 
  type User, type InsertUser, 
  type FraClaim, type InsertFraClaim,
  type Asset, type InsertAsset,
  type Recommendation, type InsertRecommendation,
  type Village, type InsertVillage,
  users, fraClaims, assets, recommendations, villages
} from "@shared/schema";
import { db } from "./db";
import { eq } from "drizzle-orm";
import { AuthUtils } from "./auth";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // FRA Claims
  getFraClaims(): Promise<FraClaim[]>;
  getFraClaimById(id: string): Promise<FraClaim | undefined>;
  createFraClaim(claim: InsertFraClaim): Promise<FraClaim>;
  updateFraClaimStatus(id: string, status: string): Promise<FraClaim | undefined>;
  getFraClaimsByVillage(village: string): Promise<FraClaim[]>;
  getFraClaimsByStatus(status: string): Promise<FraClaim[]>;
  
  // Assets
  getAssets(): Promise<Asset[]>;
  getAssetById(id: string): Promise<Asset | undefined>;
  createAsset(asset: InsertAsset): Promise<Asset>;
  getAssetsByVillage(village: string): Promise<Asset[]>;
  getAssetsByType(type: string): Promise<Asset[]>;
  
  // Recommendations
  getRecommendations(): Promise<Recommendation[]>;
  getRecommendationById(id: string): Promise<Recommendation | undefined>;
  createRecommendation(recommendation: InsertRecommendation): Promise<Recommendation>;
  getRecommendationsByVillage(village: string): Promise<Recommendation[]>;
  getRecommendationsByPriority(priority: string): Promise<Recommendation[]>;
  
  // Villages
  getVillages(): Promise<Village[]>;
  getVillageById(id: string): Promise<Village | undefined>;
  createVillage(village: InsertVillage): Promise<Village>;
  getVillagesByDistrict(district: string): Promise<Village[]>;
}

export class DatabaseStorage implements IStorage {
  constructor() {
    // Note: Mock data initialization has been removed for security
    // Use API endpoints or admin interface to add data when needed
  }


  // User methods
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    // Validate password strength
    if (!AuthUtils.validatePasswordStrength(insertUser.password)) {
      throw new Error("Password must be at least 8 characters long and contain uppercase, lowercase, and number");
    }
    
    // Hash password before storing
    const hashedPassword = await AuthUtils.hashPassword(insertUser.password);
    
    const [user] = await db
      .insert(users)
      .values({
        ...insertUser,
        password: hashedPassword
      })
      .returning();
    return user;
  }

  // FRA Claims methods
  async getFraClaims(): Promise<FraClaim[]> {
    return await db.select().from(fraClaims);
  }

  async getFraClaimById(id: string): Promise<FraClaim | undefined> {
    const [claim] = await db.select().from(fraClaims).where(eq(fraClaims.id, id));
    return claim || undefined;
  }

  async createFraClaim(claim: InsertFraClaim): Promise<FraClaim> {
    const [newClaim] = await db
      .insert(fraClaims)
      .values(claim)
      .returning();
    return newClaim;
  }

  async updateFraClaimStatus(id: string, status: string): Promise<FraClaim | undefined> {
    // Validate status is a valid enum value
    const validStatuses = ["pending", "granted", "rejected", "under_review"];
    if (!validStatuses.includes(status)) {
      throw new Error(`Invalid status: ${status}. Must be one of: ${validStatuses.join(", ")}`);
    }
    
    const [updatedClaim] = await db
      .update(fraClaims)
      .set({ status: status as "pending" | "granted" | "rejected" | "under_review" })
      .where(eq(fraClaims.id, id))
      .returning();
    return updatedClaim || undefined;
  }

  async getFraClaimsByVillage(village: string): Promise<FraClaim[]> {
    return await db.select().from(fraClaims).where(eq(fraClaims.village, village));
  }

  async getFraClaimsByStatus(status: string): Promise<FraClaim[]> {
    return await db.select().from(fraClaims).where(eq(fraClaims.status, status as "pending" | "granted" | "rejected" | "under_review"));
  }

  // Assets methods
  async getAssets(): Promise<Asset[]> {
    return await db.select().from(assets);
  }

  async getAssetById(id: string): Promise<Asset | undefined> {
    const [asset] = await db.select().from(assets).where(eq(assets.id, id));
    return asset || undefined;
  }

  async createAsset(asset: InsertAsset): Promise<Asset> {
    const [newAsset] = await db
      .insert(assets)
      .values(asset)
      .returning();
    return newAsset;
  }

  async getAssetsByVillage(village: string): Promise<Asset[]> {
    return await db.select().from(assets).where(eq(assets.village, village));
  }

  async getAssetsByType(type: string): Promise<Asset[]> {
    return await db.select().from(assets).where(eq(assets.type, type as "pond" | "farm" | "forest" | "settlement"));
  }

  // Recommendations methods
  async getRecommendations(): Promise<Recommendation[]> {
    return await db.select().from(recommendations);
  }

  async getRecommendationById(id: string): Promise<Recommendation | undefined> {
    const [recommendation] = await db.select().from(recommendations).where(eq(recommendations.id, id));
    return recommendation || undefined;
  }

  async createRecommendation(recommendation: InsertRecommendation): Promise<Recommendation> {
    const [newRec] = await db
      .insert(recommendations)
      .values(recommendation)
      .returning();
    return newRec;
  }

  async getRecommendationsByVillage(village: string): Promise<Recommendation[]> {
    return await db.select().from(recommendations).where(eq(recommendations.village, village));
  }

  async getRecommendationsByPriority(priority: string): Promise<Recommendation[]> {
    return await db.select().from(recommendations).where(eq(recommendations.priority, priority as "high" | "medium" | "low"));
  }

  // Villages methods
  async getVillages(): Promise<Village[]> {
    return await db.select().from(villages);
  }

  async getVillageById(id: string): Promise<Village | undefined> {
    const [village] = await db.select().from(villages).where(eq(villages.id, id));
    return village || undefined;
  }

  async createVillage(village: InsertVillage): Promise<Village> {
    const [newVillage] = await db
      .insert(villages)
      .values(village)
      .returning();
    return newVillage;
  }

  async getVillagesByDistrict(district: string): Promise<Village[]> {
    return await db.select().from(villages).where(eq(villages.district, district));
  }
}

export const storage = new DatabaseStorage();