export const dynamic = "force-dynamic";
export async function GET() {
  try {
    const [repos, events] = await Promise.all(
      ["repos?per_page=100&sort=updated", "events/public?per_page=6"].map(
        async (path) => {
          const r = await fetch(
            "https://api.github.com/users/Zeeshan2374/" + path,
            {
              next: { revalidate: 1800 },
              signal: AbortSignal.timeout(9000),
              headers: {
                Accept: "application/vnd.github+json",
                ...(process.env.GITHUB_TOKEN
                  ? { Authorization: "Bearer " + process.env.GITHUB_TOKEN }
                  : {}),
              },
            },
          );
          return r.ok ? r.json() : null;
        },
      ),
    );
    if (!repos) throw Error();
    return Response.json(
      {
        repos: repos.filter((r: { private: boolean }) => !r.private),
        events: events || [],
      },
      {
        headers: {
          "Cache-Control": "public,s-maxage=1800,stale-while-revalidate=600",
        },
      },
    );
  } catch {
    return Response.json({ error: "GitHub unavailable" }, { status: 503 });
  }
}
