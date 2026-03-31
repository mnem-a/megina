"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"

export interface Photo {
  id: string
  url: string
  name: string
}

interface GalleryContextType {
  photos: Photo[]
  title: string
  isAdmin: boolean
  setTitle: (title: string) => void
  addPhotos: (newPhotos: Photo[]) => void
  deletePhoto: (id: string) => void
  updatePhoto: (id: string, updates: Partial<Photo>) => void
  login: (password: string) => boolean
  logout: () => void
}

const GalleryContext = createContext<GalleryContextType | undefined>(undefined)

const ADMIN_PASSWORD = "admin123"

const defaultPhotos: Photo[] = [
  { id: "1", url: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&q=80", name: "Mountain Vista" },
  { id: "2", url: "https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=800&q=80", name: "Forest Path" },
  { id: "3", url: "https://images.unsplash.com/photo-1447752875215-b2761acb3c5d?w=800&q=80", name: "Misty Woods" },
  { id: "4", url: "https://images.unsplash.com/photo-1433086966358-54859d0ed716?w=800&q=80", name: "Waterfall" },
  { id: "5", url: "https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=800&q=80", name: "Lake Reflection" },
  { id: "6", url: "https://images.unsplash.com/photo-1472214103451-9374bd1c798e?w=800&q=80", name: "Green Valley" },
]

export function GalleryProvider({ children }: { children: ReactNode }) {
  const [photos, setPhotos] = useState<Photo[]>(defaultPhotos)
  const [title, setTitle] = useState("Photo Gallery")
  const [isAdmin, setIsAdmin] = useState(false)

  useEffect(() => {
    const savedTitle = localStorage.getItem("gallery-title")
    const savedPhotos = localStorage.getItem("gallery-photos")
    const savedAdmin = sessionStorage.getItem("is-admin")
    
    if (savedTitle) setTitle(savedTitle)
    if (savedPhotos) {
      try {
        setPhotos(JSON.parse(savedPhotos))
      } catch {
        setPhotos(defaultPhotos)
      }
    }
    if (savedAdmin === "true") setIsAdmin(true)
  }, [])

  useEffect(() => {
    localStorage.setItem("gallery-title", title)
  }, [title])

  useEffect(() => {
    localStorage.setItem("gallery-photos", JSON.stringify(photos))
  }, [photos])

  const addPhotos = (newPhotos: Photo[]) => {
    setPhotos((prev) => [...prev, ...newPhotos])
  }

  const deletePhoto = (id: string) => {
    setPhotos((prev) => prev.filter((photo) => photo.id !== id))
  }

  const updatePhoto = (id: string, updates: Partial<Photo>) => {
    setPhotos((prev) =>
      prev.map((photo) => (photo.id === id ? { ...photo, ...updates } : photo))
    )
  }

  const login = (password: string) => {
    if (password === ADMIN_PASSWORD) {
      setIsAdmin(true)
      sessionStorage.setItem("is-admin", "true")
      return true
    }
    return false
  }

  const logout = () => {
    setIsAdmin(false)
    sessionStorage.removeItem("is-admin")
  }

  return (
    <GalleryContext.Provider
      value={{
        photos,
        title,
        isAdmin,
        setTitle,
        addPhotos,
        deletePhoto,
        updatePhoto,
        login,
        logout,
      }}
    >
      {children}
    </GalleryContext.Provider>
  )
}

export function useGallery() {
  const context = useContext(GalleryContext)
  if (!context) {
    throw new Error("useGallery must be used within a GalleryProvider")
  }
  return context
}
