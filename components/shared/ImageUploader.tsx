'use client'

import { useRef, useState } from 'react'
import { Camera, Image, Loader2 } from 'lucide-react'
import { compressImage } from '@/lib/image-utils'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { toast } from 'sonner'

interface Props {
  onCapture: (base64: string, mediaType: string) => void
  loading?: boolean
  label?: string
}

export default function ImageUploader({ onCapture, loading = false, label = 'Agregar foto' }: Props) {
  const cameraRef = useRef<HTMLInputElement>(null)
  const galleryRef = useRef<HTMLInputElement>(null)
  const [sheetOpen, setSheetOpen] = useState(false)
  const [compressing, setCompressing] = useState(false)

  async function handleFile(file: File) {
    if (!file.type.startsWith('image/')) {
      toast.error('El archivo debe ser una imagen')
      return
    }
    setSheetOpen(false)
    setCompressing(true)
    try {
      const { base64, mediaType, sizeKb } = await compressImage(file)
      if (sizeKb > 5000) {
        toast.error('La imagen es muy grande incluso comprimida')
        return
      }
      onCapture(base64, mediaType)
    } catch {
      toast.error('Error al procesar la imagen')
    } finally {
      setCompressing(false)
    }
  }

  const isLoading = loading || compressing

  return (
    <>
      <Button
        onClick={() => setSheetOpen(true)}
        disabled={isLoading}
        className="w-full h-14 bg-[#4A7C59] hover:bg-[#3d6b4a] text-white gap-3 text-base rounded-2xl"
      >
        {isLoading
          ? <><Loader2 className="w-5 h-5 animate-spin" /> Analizando...</>
          : <><Camera className="w-5 h-5" /> {label}</>
        }
      </Button>

      {/* inputs ocultos */}
      <input
        ref={cameraRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={e => e.target.files?.[0] && handleFile(e.target.files[0])}
      />
      <input
        ref={galleryRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={e => e.target.files?.[0] && handleFile(e.target.files[0])}
      />

      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent side="bottom" className="rounded-t-3xl pb-8">
          <SheetHeader className="mb-6">
            <SheetTitle>¿Cómo querés agregar la foto?</SheetTitle>
          </SheetHeader>
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => cameraRef.current?.click()}
              className="flex flex-col items-center gap-3 p-5 rounded-2xl bg-[#E8F0EA] hover:bg-[#d4e7d8] transition-colors"
            >
              <div className="w-12 h-12 rounded-full bg-[#4A7C59] flex items-center justify-center">
                <Camera className="w-6 h-6 text-white" />
              </div>
              <span className="text-sm font-medium text-[#2C4A35]">Sacar foto</span>
            </button>
            <button
              onClick={() => galleryRef.current?.click()}
              className="flex flex-col items-center gap-3 p-5 rounded-2xl bg-gray-50 hover:bg-gray-100 transition-colors"
            >
              <div className="w-12 h-12 rounded-full bg-gray-200 flex items-center justify-center">
                <Image className="w-6 h-6 text-gray-600" />
              </div>
              <span className="text-sm font-medium text-gray-700">Desde galería</span>
            </button>
          </div>
        </SheetContent>
      </Sheet>
    </>
  )
}
