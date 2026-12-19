import test from "node:test";
import assert from "node:assert/strict";
import { ID, field, withMock } from "./helpers.js";

const published = { id: ID, title: "T", slug: "t", body: "", category: "GUIDE", is_featured: false, published_at: "2026-12-01T00:00:00", author: null, vote_count: 2 };
const mine = { id: ID, title: "T", slug: "t", body: "B", category: "GUIDE", status: "DRAFT", published_at: null };

test("published articles come from the public route", async () => {
  await withMock(200, { list: [published], total_list: 1, total_pages: 1 }, async (c, seen) => {
    const page = await c.blog.list({ category: "GUIDE", language: "EN", limit: 5 });
    assert.equal(page.list[0].voteCount, 2);
    assert.equal(seen[0].url, "/api/public/admin/blog/list?category=GUIDE&language=EN&limit=5");
  });
  await withMock(200, null, async (c, seen) => {
    assert.equal(await c.blog.get("none"), null);
    assert.equal(seen[0].url, "/api/public/admin/blog?slug=none");
  });
});

test("own articles: create, update and list", async () => {
  await withMock(201, mine, async (c, seen) => {
    assert.equal((await c.blog.create({ title: "T", category: "GUIDE", body: "B", submitForReview: false })).status, "DRAFT");
    assert.deepEqual([seen[0].method, seen[0].url], ["POST", "/api/v1/client/blog"]);
    assert.deepEqual(JSON.parse(seen[0].body), { title: "T", category: "GUIDE", body: "B", submit_for_review: false });
  });
  await withMock(200, mine, async (c, seen) => {
    await c.blog.update({ id: ID, title: "T", category: "GUIDE", body: "B", coverImage: "https://x.test/a.png" });
    assert.equal(seen[0].method, "PATCH");
    assert.equal(JSON.parse(seen[0].body).cover_image, "https://x.test/a.png");
  });
  await withMock(200, { list: [mine], total_list: 1, total_pages: 1 }, async (c, seen) => {
    assert.equal((await c.blog.listMine({ skip: 0, limit: 20 })).list[0].id, ID);
    assert.equal(seen[0].url, "/api/v1/client/blog/list?skip=0&limit=20");
  });
});

test("upload sends the image as a base64 data URL", async () => {
  await withMock(201, { id: ID, file: "https://x.test/a.png", file_type: "IMAGE" }, async (c, seen) => {
    assert.equal((await c.file.upload(new TextEncoder().encode("abc"), "image/jpeg")).file, "https://x.test/a.png");
    assert.deepEqual([seen[0].method, seen[0].url], ["POST", "/api/v1/client/file"]);
    assert.equal(field(seen[0].body, "file"), "data:image/jpeg;base64,YWJj");
  });
});
