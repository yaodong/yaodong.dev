const pattern = "src/content/blog/*.md";
const posts = [...new Bun.Glob(pattern).scanSync({ onlyFiles: false })].sort();

if (posts.length === 0) {
  console.error(`No posts found matching ${pattern}`);
  process.exitCode = 1;
}

for (const post of posts) {
  const { exitCode } = Bun.spawnSync(
    [process.execPath, "run", "scripts/generate-og-image.ts", post],
    { stdout: "inherit", stderr: "inherit" },
  );
  if (exitCode !== 0) process.exitCode = 1;
}
