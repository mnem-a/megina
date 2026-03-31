"use client"

import { useState } from "react"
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
import { Lock, LogOut, Pencil, Check, X } from "lucide-react"

export function GalleryHeader() {
  const { title, setTitle, isAdmin, login, logout } = useGallery()
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [isEditing, setIsEditing] = useState(false)
  const [editedTitle, setEditedTitle] = useState(title)
  const [dialogOpen, setDialogOpen] = useState(false)

  const handleLogin = () => {
    const success = login(password)
    if (success) {
      setPassword("")
      setError("")
      setDialogOpen(false)
    } else {
      setError("Incorrect password")
    }
  }

  const handleSaveTitle = () => {
    setTitle(editedTitle)
    setIsEditing(false)
  }

  const handleCancelEdit = () => {
    setEditedTitle(title)
    setIsEditing(false)
  }

  return (
    <header className="relative w-full">
      <div className="flex items-start justify-end gap-3 p-4">
        <span className="text-xs text-muted-foreground tracking-wider select-none">
          mnemo.w
        </span>
        
        {isAdmin ? (
          <Button
            variant="outline"
            size="icon"
            className="h-8 w-8 shrink-0"
            onClick={logout}
            title="Logout"
          >
            <LogOut className="h-3.5 w-3.5" />
          </Button>
        ) : (
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8 shrink-0"
                title="Admin Login"
              >
                <Lock className="h-3.5 w-3.5" />
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-sm">
              <DialogHeader>
                <DialogTitle>Admin Login</DialogTitle>
                <DialogDescription>Enter password to access admin features.</DialogDescription>
              </DialogHeader>
              <div className="flex flex-col gap-4 pt-4">
                <Input
                  type="password"
                  placeholder="Enter password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value)
                    setError("")
                  }}
                  onKeyDown={(e) => e.key === "Enter" && handleLogin()}
                />
                {error && (
                  <p className="text-sm text-destructive">{error}</p>
                )}
                <Button onClick={handleLogin} className="w-full">
                  Login
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        )}
      </div>

      <div className="px-4 pb-8 pt-4">
        {isAdmin && isEditing ? (
          <div className="flex items-center justify-center gap-2">
            <Input
              value={editedTitle}
              onChange={(e) => setEditedTitle(e.target.value)}
              className="max-w-md text-center text-2xl font-semibold h-12"
              autoFocus
              onKeyDown={(e) => {
                if (e.key === "Enter") handleSaveTitle()
                if (e.key === "Escape") handleCancelEdit()
              }}
            />
            <Button size="icon" variant="ghost" onClick={handleSaveTitle}>
              <Check className="h-4 w-4" />
            </Button>
            <Button size="icon" variant="ghost" onClick={handleCancelEdit}>
              <X className="h-4 w-4" />
            </Button>
          </div>
        ) : (
          <div className="flex items-center justify-center gap-2">
            <h1 className="text-3xl md:text-4xl font-semibold text-foreground tracking-tight text-center text-balance">
              {title}
            </h1>
            {isAdmin && (
              <Button
                size="icon"
                variant="ghost"
                onClick={() => setIsEditing(true)}
                className="shrink-0"
              >
                <Pencil className="h-4 w-4" />
              </Button>
            )}
          </div>
        )}
      </div>
    </header>
  )
}
