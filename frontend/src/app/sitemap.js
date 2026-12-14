import { getLessons } from "@/lib/lessons/store"
import { getSiteUrl } from "@/lib/siteUrl"

export const dynamic = "force-static"

export default function sitemap() {
  return [{ url: getSiteUrl() }, ...getLessons().map((l) => ({ url: `${getSiteUrl()}/lessons/${l.slug}` }))]
}
