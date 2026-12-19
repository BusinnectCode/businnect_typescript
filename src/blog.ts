import { query, type Http, type Language, type Page, type PageOptions } from "./shared.js";

export type BlogCategory =
  | "ANNOUNCEMENT" | "GUIDE" | "COMMUNITY" | "SECURITY" | "INSIGHTS" | "NETWORKING" | "FOUNDERS"
  | "FREELANCE" | "JOBS" | "PRODUCT" | "PARTNERSHIPS" | "SUCCESS_STORY" | "OTHER";

export type BlogStatus = "DRAFT" | "PENDING_REVIEW" | "APPROVED" | "REJECTED";

interface BlogBase {
  title: string;
  slug: string;
  /** Markdown. Empty in a list of published articles. */
  body: string;
  category: BlogCategory;
  summary: string;
  cover: string | null;
  isFeatured: boolean;
  isUnlisted: boolean;
  language: Language | null;
  updatedAt: string | null;
}

/** A published article, as any reader sees it. */
export interface PublishedBlog extends BlogBase {
  id: string | null;
  publishedAt: string;
  voteCount: number;
  author: { username: string; businessName: string | null; profileImage: string | null; isVerified: boolean } | null;
}

/** One of your own articles, in any status. */
export interface MyBlog extends BlogBase {
  id: string;
  status: BlogStatus;
  createdAt: string;
  publishedAt: string | null;
  rejectionReason: string | null;
}

export interface CreateBlogRequest {
  title: string;
  category: BlogCategory;
  /** Markdown. */
  body: string;
  /** A link, such as the one from file.upload, or a base64 data URL. */
  coverImage?: string;
  /** True publishes at once. Left out or false, the article is a private draft. */
  submitForReview?: boolean;
  /** True makes the article readable by its link only. */
  isUnlisted?: boolean;
  language?: Language;
}

export interface UpdateBlogRequest extends CreateBlogRequest {
  id: string;
}

export interface ListBlogRequest extends PageOptions {
  title?: string;
  category?: BlogCategory;
  language?: Language;
}

export class BlogResource {
  constructor(private readonly http: Http) {}

  /** Lists published articles. This is public data, read through the public route. */
  async list(options: ListBlogRequest = {}): Promise<Page<PublishedBlog>> {
    return this.http.send("GET", `/api/public/admin/blog/list${query(options)}`);
  }

  /** Reads one published article, or null when there is none with this slug. */
  async get(slug: string): Promise<PublishedBlog | null> {
    return this.http.send("GET", `/api/public/admin/blog${query({ slug })}`);
  }

  /** Writes an article of your own. */
  async create(request: CreateBlogRequest): Promise<MyBlog> {
    return this.http.send("POST", "/api/v1/client/blog", request);
  }

  /** Edits an article of your own. Title, category and body are sent in full; submitForReview decides the new status. */
  async update(request: UpdateBlogRequest): Promise<MyBlog> {
    return this.http.send("PATCH", "/api/v1/client/blog", request);
  }

  /** Lists your own articles in every status, newest first. */
  async listMine(options: PageOptions = {}): Promise<Page<MyBlog>> {
    return this.http.send("GET", `/api/v1/client/blog/list${query(options)}`);
  }
}
