"use client"

import { useState, useRef } from "react"
import { useGallery } from "@/lib/gallery-context"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Plus, Upload, Link, X } from "lucide-react"

interface PendingPhoto {
  id: string
  name: string
  url: string
  preview?: string
}

export function UploadPanel() {
  const { isAdmin, addPhotos } = useGallery()
  const [open, setOpen] = useState(false)
  const [pendingPhotos, setPendingPhotos] = useState<PendingPhoto[]>([])
  const [urlInput, setUrlInput] = useState("")
  const fileInputRef = useRef<HTMLInputElement>(null)

  if (!isAdmin) return null

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files) return

    Array.from(files).forEach((file) => {
      const reader = new FileReader()
      reader.onload = (event) => {
        const dataUrl = event.target?.result as string
        setPendingPhotos((prev) => [
          ...prev,
          {
            id: crypto.randomUUID(),
            name: file.name.replace(/\.[^/.]+$/, ""),
            url: dataUrl,
            preview: dataUrl,
          },
        ])
      }
      reader.readAsDataURL(file)
    })

    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
  }

  const handleAddUrl = () => {
    if (!urlInput.trim()) return
    setPendingPhotos((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        name: `Photo ${prev.length + 1}`,
        url: urlInput.trim(),
      },
    ])
    setUrlInput("")
  }

  const handleRemovePending = (id: string) => {
    setPendingPhotos((prev) => prev.filter((p) => p.id !== id))
  }

  const handleUpload = () => {
    if (pendingPhotos.length === 0) return
    addPhotos(pendingPhotos.map(({ id, name, url }) => ({ id, name, url })))
    setPendingPhotos([])
    setOpen(false)
  }

  const handleCancel = () => {
    setPendingPhotos([])
    setUrlInput("")
    setOpen(false)
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="fixed bottom-6 right-6 h-12 w-12 rounded-full shadow-lg">
          <Plus className="h-5 w-5" />
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Upload Photos</DialogTitle>
          <DialogDescription>Add photos by selecting files or pasting image URLs.</DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-4 pt-4">
          <div className="flex gap-2">
            <Input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={handleFileChange}
              className="hidden"
              id="file-upload"
            />
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload className="h-4 w-4 mr-2" />
              Choose Files
            </Button>
          </div>

          <div className="flex gap-2">
            <Input
              placeholder="Or paste image URL..."
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleAddUrl()}
            />
            <Button variant="outline" onClick={handleAddUrl}>
              <Link className="h-4 w-4" />
            </Button>
          </div>

          {pendingPhotos.length > 0 && (
            <div className="border rounded-lg p-3 max-h-60 overflow-y-auto">
              <p className="text-sm text-muted-foreground mb-2">
                {pendingPhotos.length} photo{pendingPhotos.length !== 1 && "s"} ready
              </p>
              <div className="grid grid-cols-4 gap-2">
                {pendingPhotos.map((photo) => (
                  <div key={photo.id} className="relative group">
                    <div className="aspect-square rounded overflow-hidden bg-muted">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={photo.preview || photo.url}
                        alt={photo.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <button
                      onClick={() => handleRemovePending(photo.id)}
                      className="absolute -top-1 -right-1 h-5 w-5 bg-destructive text-destructive-foreground rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex gap-2 justify-end">
            <Button variant="outline" onClick={handleCancel}>
              Cancel
            </Button>
            <Button onClick={handleUpload} disabled={pendingPhotos.length === 0}>
              Upload {pendingPhotos.length > 0 && `(${pendingPhotos.length})`}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
