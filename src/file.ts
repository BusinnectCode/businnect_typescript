import type { Bytes, Http } from "./shared.js";

export interface UploadedFile {
  id: string;
  /** The link of the stored image. */
  file: string;
  filePublicId: string;
  fileType: "IMAGE" | "VIDEO" | "PDF";
  name: string | null;
  description: string | null;
  priority: number;
  createdAt: string;
}

export class FileResource {
  constructor(private readonly http: Http) {}

  /** Stores an image and returns its link, for a blog cover or an image inside an article. */
  async upload(data: Bytes, type = "image/png"): Promise<UploadedFile> {
    const bytes = new Uint8Array(data instanceof Blob ? await data.arrayBuffer() : data);
    let binary = "";
    for (let i = 0; i < bytes.length; i += 8192) binary += String.fromCharCode(...bytes.subarray(i, i + 8192));
    const form = new FormData();
    form.set("file", `data:${(data instanceof Blob && data.type) || type};base64,${btoa(binary)}`);
    return this.http.send("POST", "/api/v1/client/file", form);
  }
}
