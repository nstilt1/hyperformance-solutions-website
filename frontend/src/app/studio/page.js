import { notFound } from "next/navigation"
import Studio from "@/components/studio/Studio"
import { readLessonSources } from "@/lib/lessons/store"

export const metadata = { title: "Studio", robots: { index: false } }

export default function StudioPage() {
  if (process.env.NODE_ENV !== "development") notFound()
  return <Studio sources={readLessonSources()} />
}
