import { expect, test } from "bun:test";
import { cp, mkdir, mkdtemp, rm, symlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

const root = join(import.meta.dir, "..");

test.each([
  { name: "returns nonzero after an earlier post fails and a later post succeeds", firstTitle: "[unfinished", fails: true },
  { name: "returns zero when all posts succeed", firstTitle: "First post", fails: false },
])("generate:og:all $name", async ({ firstTitle, fails }) => {
  const cwd = await mkdtemp(join(tmpdir(), "generate-og-all-"));
  try {
    const posts = join(cwd, "src/content/blog");
    const lib = join(cwd, "src/lib");
    await Promise.all([
      mkdir(posts, { recursive: true }),
      mkdir(lib, { recursive: true }),
      cp(join(root, "scripts"), join(cwd, "scripts"), { recursive: true }),
      cp(join(root, "package.json"), join(cwd, "package.json")),
      symlink(join(root, "node_modules"), join(cwd, "node_modules"), "junction"),
    ]);
    await Promise.all([
      cp(join(root, "src/lib/reading-time.ts"), join(lib, "reading-time.ts")),
      writeFile(join(posts, "01-first.md"), `---\ntitle: ${firstTitle}\n---\nPost body.\n`),
      writeFile(join(posts, "02-second.md"), "---\ntitle: Second post\n---\nPost body.\n"),
    ]);

    const result = Bun.spawnSync([process.execPath, "run", "generate:og:all"], { cwd });
    const output = result.stdout.toString();
    expect(output).toContain("02-second.png");
    if (fails) {
      expect(result.stderr.toString()).toContain("Error generating OG image:");
      expect(result.exitCode).not.toBe(0);
    } else {
      expect(output).toContain("01-first.png");
      expect(result.exitCode).toBe(0);
    }
  } finally {
    await rm(cwd, { recursive: true, force: true });
  }
});
