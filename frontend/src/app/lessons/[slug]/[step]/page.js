import { notFound } from "next/navigation"
import LessonPlayer from "@/components/lesson/LessonPlayer"
import { getLesson, getLessons } from "@/lib/lessons/store"

export const dynamicParams = false
export const generateStaticParams = () =>
  getLessons().flatMap(({ slug, steps }) => steps.map((_, i) => ({ slug, step: String(i + 1) })))

export async function generateMetadata({ params }) {
  const { slug, step } = await params
  const found = getLesson(slug)
  const title = found?.lesson.steps[Number(step) - 1]?.title
  return title ? { title: `${title} (${found.lesson.title})` } : {}
}

export default async function StepPage({ params }) {
  const { slug, step } = await params
  const found = getLesson(slug)
  const index = Number(step) - 1
  if (!found?.lesson.steps[index]) notFound()
  return <LessonPlayer lesson={found.lesson} index={index} unlocks={found.links.unlocks} />
}
