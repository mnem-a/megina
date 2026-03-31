"use client"

import { useState, useEffect, useCallback } from "react"
import Image from "next/image"
import { useGallery, type Photo } from "@/lib/gallery-context"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog"
import { Download, Trash2, Pencil, Check, X, ImageIcon, ChevronLeft, ChevronRight } from "lucide-react"

function PhotoCard({ 
  photo, 
  onPreview 
}: { 
  photo: Photo
  onPreview: () => void 
}) {
  const { isAdmin, deletePhoto } = useGallery()
  const [isEditing, setIsEditing] = useState(false)
  const [editedName, setEditedName] = useState(photo.name)
  const [editedUrl, setEditedUrl] = useState(photo.url)
  const { updatePhoto } = useGallery()

  const handleDownload = async (e: React.MouseEvent) => {
    e.stopPropagation()
    try {
      const response = await fetch(photo.url)
      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement("a")
      link.href = url
      link.download = `${photo.name || "photo"}.jpg`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)
    } catch {
      window.open(photo.url, "_blank")
    }
  }

  const handleSave = () => {
    updatePhoto(photo.id, { name: editedName, url: editedUrl })
    setIsEditing(false)
  }

  const handleCancel = () => {
    setEditedName(photo.name)
    setEditedUrl(photo.url)
    setIsEditing(false)
  }

  return (
    <>
      <div className="group relative overflow-hidden rounded-lg bg-card border border-border shadow-sm transition-shadow hover:shadow-md">
        <div
          className="aspect-square relative cursor-pointer"
          onClick={() => !isEditing && onPreview()}
        >
          <Image
            src={photo.url}
            alt={photo.name}
            fill
            className="object-cover"
            sizes="(max-width: 640px) 33vw, (max-width: 1024px) 50vw, 33vw"
          />
        </div>
        
        <div className="absolute inset-0 bg-foreground/0 group-hover:bg-foreground/10 transition-colors pointer-events-none" />
        
        <div className="absolute bottom-0 left-0 right-0 p-2 bg-gradient-to-t from-foreground/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
          <p className="text-sm font-medium text-white truncate">{photo.name}</p>
        </div>

        <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <Button
            size="icon"
            variant="secondary"
            className="h-7 w-7"
            onClick={handleDownload}
            title="Download"
          >
            <Download className="h-3.5 w-3.5" />
          </Button>
          {isAdmin && (
            <>
              <Button
                size="icon"
                variant="secondary"
                className="h-7 w-7"
                onClick={(e) => {
                  e.stopPropagation()
                  setIsEditing(true)
                }}
                title="Edit"
              >
                <Pencil className="h-3.5 w-3.5" />
              </Button>
              <Button
                size="icon"
                variant="destructive"
                className="h-7 w-7"
                onClick={(e) => {
                  e.stopPropagation()
                  deletePhoto(photo.id)
                }}
                title="Delete"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </>
          )}
        </div>
      </div>

      <Dialog open={isEditing} onOpenChange={setIsEditing}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Photo</DialogTitle>
            <DialogDescription>Update the photo name or image URL.</DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-4 pt-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Name</label>
              <Input
                value={editedName}
                onChange={(e) => setEditedName(e.target.value)}
                placeholder="Photo name"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Image URL</label>
              <Input
                value={editedUrl}
                onChange={(e) => setEditedUrl(e.target.value)}
                placeholder="https://..."
              />
            </div>
            <div className="flex gap-2 justify-end">
              <Button variant="outline" onClick={handleCancel}>
                <X className="h-4 w-4 mr-2" />
                Cancel
              </Button>
              <Button onClick={handleSave}>
                <Check className="h-4 w-4 mr-2" />
                Save
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}

export function PhotoGrid() {
  const { photos } = useGallery()
  const [previewIndex, setPreviewIndex] = useState<number | null>(null)

  const currentPhoto = previewIndex !== null ? photos[previewIndex] : null
  const hasPrevious = previewIndex !== null && previewIndex > 0
  const hasNext = previewIndex !== null && previewIndex < photos.length - 1

  const goToPrevious = useCallback(() => {
    if (hasPrevious) {
      setPreviewIndex(previewIndex! - 1)
    }
  }, [hasPrevious, previewIndex])

  const goToNext = useCallback(() => {
    if (hasNext) {
      setPreviewIndex(previewIndex! + 1)
    }
  }, [hasNext, previewIndex])

  const handleDownload = async () => {
    if (!currentPhoto) return
    try {
      const response = await fetch(currentPhoto.url)
      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement("a")
      link.href = url
      link.download = `${currentPhoto.name || "photo"}.jpg`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)
    } catch {
      window.open(currentPhoto.url, "_blank")
    }
  }

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (previewIndex === null) return
      
      if (e.key === "ArrowLeft") {
        e.preventDefault()
        goToPrevious()
      } else if (e.key === "ArrowRight") {
        e.preventDefault()
        goToNext()
      } else if (e.key === "Escape") {
        setPreviewIndex(null)
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [previewIndex, goToPrevious, goToNext])

  if (photos.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
        <ImageIcon className="h-12 w-12 mb-4" />
        <p className="text-lg">No photos yet</p>
        <p className="text-sm">Upload some photos to get started</p>
      </div>
    )
  }

  return (
    <>
      <div className="grid grid-cols-3 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 md:gap-4">
        {photos.map((photo, index) => (
          <PhotoCard 
            key={photo.id} 
            photo={photo} 
            onPreview={() => setPreviewIndex(index)}
          />
        ))}
      </div>

      {/* Lightbox Preview with Navigation */}
      <Dialog open={previewIndex !== null} onOpenChange={(open) => !open && setPreviewIndex(null)}>
        <DialogContent className="max-w-4xl p-0 overflow-hidden bg-card/95 backdrop-blur-sm" aria-describedby={undefined}>
          <div className="relative">
            {/* Header */}
            <div className="absolute top-0 left-0 right-0 z-10 flex items-center justify-between p-4 bg-gradient-to-b from-foreground/40 to-transparent">
              <h3 className="text-white font-medium truncate max-w-[60%]">
                {currentPhoto?.name}
              </h3>
              <span className="text-white/80 text-sm">
                {previewIndex !== null ? previewIndex + 1 : 0} / {photos.length}
              </span>
            </div>

            {/* Image Container */}
            <div className="relative aspect-[4/3] w-full bg-foreground/5">
              {currentPhoto && (
                <Image
                  src={currentPhoto.url}
                  alt={currentPhoto.name}
                  fill
                  className="object-contain"
                  priority
                />
              )}
            </div>

            {/* Navigation Buttons */}
            <Button
              size="icon"
              variant="secondary"
              className="absolute left-3 top-1/2 -translate-y-1/2 h-10 w-10 rounded-full bg-background/80 hover:bg-background shadow-lg disabled:opacity-30"
              onClick={goToPrevious}
              disabled={!hasPrevious}
              aria-label="Previous image"
            >
              <ChevronLeft className="h-6 w-6" />
            </Button>

            <Button
              size="icon"
              variant="secondary"
              className="absolute right-3 top-1/2 -translate-y-1/2 h-10 w-10 rounded-full bg-background/80 hover:bg-background shadow-lg disabled:opacity-30"
              onClick={goToNext}
              disabled={!hasNext}
              aria-label="Next image"
            >
              <ChevronRight className="h-6 w-6" />
            </Button>

            {/* Bottom Actions */}
            <div className="absolute bottom-0 left-0 right-0 flex items-center justify-center gap-2 p-4 bg-gradient-to-t from-foreground/40 to-transparent">
              <Button 
                onClick={handleDownload} 
                variant="secondary"
                className="bg-background/80 hover:bg-background"
              >
                <Download className="h-4 w-4 mr-2" />
                Download
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
