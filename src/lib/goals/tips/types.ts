import type { Item, List } from "../queries";

export type Tip = {
  id: string;
  score: number;
  text: string;
};

export type TipContext = {
  items: Item[];
  lists: List[];
  year: number;
};