import type { Item, List } from "../queries";

export type Insight = {
  id: string;
  type: string;
  score: number;
  category?: string;
  text: string;
  titles?: string[];
};

export type InsightContext = {
  items: Item[];
  lists: List[];
  year: number;
};