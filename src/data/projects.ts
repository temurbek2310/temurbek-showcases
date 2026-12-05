import type { Localized } from "./i18n";
import data from "./projects.json";

export const categories = ["hotel", "restaurant", "service"] as const;
export const statuses = ["live", "building"] as const;

export type Category = (typeof categories)[number];
export type Status = (typeof statuses)[number];

export interface Project {
  slug: string;
  name: string;
  city: Localized;
  category: Category;
  status: Status;
  url: string;
  screenshot: string;
  lighthouse: number;
  description: Localized;
}

// JSON imports widen "hotel" to string, hence the cast
export const projects = data as Project[];
