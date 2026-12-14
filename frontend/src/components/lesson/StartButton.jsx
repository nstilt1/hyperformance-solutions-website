"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { useProgress } from "@/lib/progress"

export default function StartButton({ slug, stepIds }) {
  const [{ done }] = useProgress(slug)
  const next = stepIds.findIndex((id) => !done[id])
  const started = stepIds.some((id) => done[id])
  return (
    <Button asChild className="mt-7 h-12 px-7 text-base">
      <Link href={`/lessons/${slug}/${next < 0 ? 1 : next + 1}`}>
        {!started ? "Start the lesson" : next < 0 ? "Go through it again" : `Continue at step ${next + 1}`}
      </Link>
    </Button>
  )
}
