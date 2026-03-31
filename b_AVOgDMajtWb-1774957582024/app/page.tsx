"use client"

import { GalleryProvider } from "@/lib/gallery-context"
import { GalleryHeader } from "@/components/gallery-header"
import { PhotoGrid } from "@/components/photo-grid"
import { UploadPanel } from "@/components/upload-panel"

export default function Home() {
  return (
    <GalleryProvider>
      <main className="min-h-screen bg-background">
        <GalleryHeader />
        <div className="px-4 pb-20">
          <PhotoGrid />
        </div>
        <UploadPanel />
      </main>
    </GalleryProvider>
  )
}
