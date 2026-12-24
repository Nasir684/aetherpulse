export type RepoInfo = {
  owner: string;
  repo: string;
  description: string;
  stars: number;
  language: string;
  defaultBranch: string;
  files: string[];
  readme: string;
};

export function parseGithubUrl(url: string): { owner: string; repo: string } | null {
  const match = url.trim().match(/github\.com[/:]([^/\s]+)\/([^/\s#?]+)/i);
  if (!match) return null;
  return { owner: match[1], repo: match[2].replace(/\.git$/, "") };
}

export function isGithubUrl(text: string): boolean {
  return Boolean(parseGithubUrl(text));
}

export async function fetchGithubRepo(url: string): Promise<RepoInfo> {
  const parsed = parseGithubUrl(url);
  if (!parsed) throw new Error("Paste a GitHub repo link like https://github.com/owner/repo");

  const { owner, repo } = parsed;
  const headers = { Accept: "application/vnd.github+json" };

  const repoRes = await fetch(`https://api.github.com/repos/${owner}/${repo}`, { headers });
  if (!repoRes.ok) throw new Error("Repo not found or private. Only public repos work free.");
  const repoData = await repoRes.json();

  const branch = repoData.default_branch || "main";

  const treeRes = await fetch(
    `https://api.github.com/repos/${owner}/${repo}/git/trees/${branch}?recursive=1`,
    { headers }
  );
  const treeData = treeRes.ok ? await treeRes.json() : { tree: [] };
  const files = (treeData.tree || [])
    .filter((x: any) => x.type === "blob")
    .map((x: any) => x.path)
    .slice(0, 200);

  let readme = "";
  try {
    const readmeRes = await fetch(`https://api.github.com/repos/${owner}/${repo}/readme`, {
      headers: { Accept: "application/vnd.github.raw+json" },
    });
    if (readmeRes.ok) readme = (await readmeRes.text()).slice(0, 6000);
  } catch {}

  return {
    owner,
    repo,
    description: repoData.description || "",
    stars: repoData.stargazers_count || 0,
    language: repoData.language || "",
    defaultBranch: branch,
    files,
    readme,
  };
}

export function githubPrompt(info: RepoInfo, question: string): string {
  return [
    `Explain this GitHub repository in simple words.`,
    `Repo: ${info.owner}/${info.repo}`,
    `Description: ${info.description}`,
    `Language: ${info.language}, Stars: ${info.stars}, Branch: ${info.defaultBranch}`,
    `Question: ${question || "What does this repo do, how to run it, and which files are most important?"}`,
    ``,
    `Files:`,
    info.files.join("\n"),
    ``,
    `README:`,
    info.readme || "No README found.",
  ].join("\n");
}
