export interface App {
  id: string;
  name: string;
  addedAt: string;
}

export interface Review {
  id: string;
  appId: string;
  author: string;
  rating: number;
  title: string;
  content: string;
  submittedAt: string;
  fetchedAt: string;
}

export type ActionResult = {
  success?: boolean;
  error?: string;
} | null;
