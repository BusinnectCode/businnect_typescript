import { AccountResource } from "./account.js";
import { BlogResource } from "./blog.js";
import { ChatResource } from "./chat.js";
import { FileResource } from "./file.js";
import { MicropostResource } from "./micropost.js";
import { DEFAULT_BASE_URL, Http, type FetchLike } from "./shared.js";
import { WebhookResource } from "./webhook.js";

export interface BusinnectConfig {
  apiToken: string;
  baseUrl?: string;
  fetch?: FetchLike;
}

/** For the server side. Keep the token in an environment variable, never in browser code. */
export class Businnect {
  readonly account: AccountResource;
  readonly blog: BlogResource;
  readonly chat: ChatResource;
  readonly file: FileResource;
  readonly micropost: MicropostResource;
  readonly webhook: WebhookResource;

  constructor(config: BusinnectConfig) {
    if (!config || !config.apiToken) throw new Error("Businnect needs an apiToken");
    const base = (config.baseUrl ?? DEFAULT_BASE_URL).replace(/\/+$/, "");
    const http = new Http(config.apiToken, base, config.fetch ?? ((...a) => fetch(...a)));
    this.account = new AccountResource(http);
    this.blog = new BlogResource(http);
    this.chat = new ChatResource(http);
    this.file = new FileResource(http);
    this.micropost = new MicropostResource(http);
    this.webhook = new WebhookResource(http);
  }
}

/** Creates a client in the same style as the other SDKs. Use it on a server; the token stays there. */
export function createClient(config: BusinnectConfig): Businnect {
  return new Businnect(config);
}
