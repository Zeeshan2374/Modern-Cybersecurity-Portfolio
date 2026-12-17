import Link from "next/link";
import { Architecture } from "../../../components/Work";
import { projects } from "../../../data/profile";
import { notFound } from "next/navigation";
export function generateStaticParams() {
  return projects.map((_, id) => ({ id: String(id) }));
}
export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params,
    p = projects[+id];
  if (!p) notFound();
  return (
    <main className="container py-16">
      <Link href="/#projects">← All projects</Link>
      <h2>{p.title}</h2>
      <small>{p.stack}</small>
      <p>{p.summary}</p>
      <Architecture index={+id} />
    </main>
  );
}
