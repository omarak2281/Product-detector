import { useState } from 'react'
import { Download } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Slider } from '@/components/ui/slider'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { useStore } from '@/store/useStore'
import { apiService } from '@/services/api'
import { useToast } from '@/hooks/use-toast'

export default function ControlsPanel() {
  const {
    canvas,
    updateCanvas,
    exportFormat,
    exportQuality,
    includeBackground,
    setExportFormat,
    setExportQuality,
    setIncludeBackground,
    productImages,
    selectedProductId,
    selectedBackgroundId,
    selectedBackgroundUrl,
    addComposition
  } = useStore()

  const { toast } = useToast()
  const [exporting, setExporting] = useState(false)

  // Center and scale current product to fit inside canvas
  const handleFitToCanvas = async () => {
    if (!selectedProductId) return
    const selectedProduct = productImages.find(p => p.id === selectedProductId)
    if (!selectedProduct) return

    const src = (selectedProduct.selectedVariant === 'processed')
      ? (selectedProduct.processedUrl || selectedProduct.url)
      : selectedProduct.url
    if (!src) return

    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.src = src
    img.onload = () => {
      const iw = img.naturalWidth || img.width
      const ih = img.naturalHeight || img.height
      if (!iw || !ih) return

      const cw = canvas.width
      const ch = canvas.height

      const scale = Math.min(cw / iw, ch / ih)
      const x = (cw - iw * scale) / 2
      const y = (ch - ih * scale) / 2

      updateCanvas({ scale, x, y, rotation: 0 })
      toast({ title: 'Fitted to canvas', description: 'Product centered and scaled to fit.' })
    }
  }

  const handleExport = async () => {
    if (!selectedProductId) {
      toast({
        title: "Export failed",
        description: "Please select a product image first.",
        variant: "destructive",
      })
      return
    }

    // Check if background is required
    if (includeBackground && !selectedBackgroundId && !selectedBackgroundUrl) {
      toast({
        title: "Export failed",
        description: "Please select a background or disable background requirement.",
        variant: "destructive",
      })
      return
    }

    const selectedProduct = productImages.find(p => p.id === selectedProductId)
    if (!selectedProduct) return

    try {
      setExporting(true)

      // Choose product image URL based on selected variant
      const productUrlRaw = (selectedProduct.selectedVariant === 'processed')
        ? (selectedProduct.processedUrl || '')
        : selectedProduct.url
      
      // For Cloudinary URLs, we can use them directly
      const productUrl = productUrlRaw || ''

      if (!productUrl) {
        toast({
          title: "Export failed",
          description: "Product image URL is not available.",
          variant: "destructive",
        })
        return
      }

      const request = {
        product_image_url: productUrl,
        background_id: includeBackground ? (selectedBackgroundId || undefined) : undefined,
        background_url: includeBackground ? (selectedBackgroundUrl || undefined) : undefined,
        canvas: {
          w: canvas.width,
          h: canvas.height,
          scale: canvas.scale,
          rotation: canvas.rotation,
          x: canvas.x,
          y: canvas.y,
          shadow: canvas.shadow
        },
        export: {
          format: exportFormat,
          quality: exportQuality,
          include_background: includeBackground
        }
      }

      const result = await apiService.exportImage(request)

      // Add to history
      addComposition({
        productUrl: productUrl,
        backgroundId: selectedBackgroundId || 0,
        canvas: canvas,
        exportFormat: exportFormat,
        exportQuality: exportQuality,
        includeBackground: includeBackground,
        downloadUrl: result.download_url
      })

      toast({
        title: "Export successful!",
        description: `Your image has been exported ${includeBackground ? 'with background' : 'without background'} and is ready for download.`,
      })

      // Trigger download with better filename and mobile fallback
      const baseName = (selectedProduct.name || 'product').replace(/\.+$/, '') // strip extension
      const safeName = baseName.replace(/[^a-z0-9-_]+/gi, '-').slice(0, 50)
      const bgSuffix = includeBackground ? 'with-bg' : 'no-bg'
      const filename = `${safeName}-${bgSuffix}-${Date.now()}.${exportFormat}`

      try {
        // Fetch as blob for cross-browser reliable download
        const resp = await fetch(result.download_url, { credentials: 'omit' })
        const blob = await resp.blob()
        const url = URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = url
        link.download = filename
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
        URL.revokeObjectURL(url)
      } catch (_) {
        // Fallback: open in new tab
        window.open(result.download_url, '_blank')
      }

    } catch (error: any) {
      console.error('Export failed:', error)
      toast({
        title: "Export failed",
        description: typeof error?.message === 'string' ? error.message : "Failed to export image. Please try again.",
        variant: "destructive",
      })
    } finally {
      setExporting(false)
    }
  }

  return (
    <div className="space-y-4">

      {/* Shadow Controls */}
      <Card>
        <CardHeader>
          <CardTitle>Shadow Settings</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Shadow Blur */}
          <div>
            <label className="text-sm font-medium mb-2 block">
              Blur: {canvas.shadow.blur}
            </label>
            <Slider
              value={[canvas.shadow.blur]}
              onValueChange={([value]) => updateCanvas({
                shadow: { ...canvas.shadow, blur: value }
              })}
              min={0}
              max={50}
              step={1}
              className="w-full"
            />
          </div>

          {/* Shadow Opacity */}
          <div>
            <label className="text-sm font-medium mb-2 block">
              Opacity: {canvas.shadow.opacity.toFixed(2)}
            </label>
            <Slider
              value={[canvas.shadow.opacity]}
              onValueChange={([value]) => updateCanvas({
                shadow: { ...canvas.shadow, opacity: value }
              })}
              min={0}
              max={1}
              step={0.05}
              className="w-full"
            />
          </div>

          {/* Shadow Offset */}
          <div>
            <label className="text-sm font-medium mb-2 block">
              Offset: {canvas.shadow.offset}
            </label>
            <Slider
              value={[canvas.shadow.offset]}
              onValueChange={([value]) => updateCanvas({
                shadow: { ...canvas.shadow, offset: value }
              })}
              min={0}
              max={50}
              step={1}
              className="w-full"
            />
          </div>
        </CardContent>
      </Card>

      {/* Export Settings */}
      <Card>
        <CardHeader>
          <CardTitle>Export Settings</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Background Toggle */}
          <div className="flex items-center space-x-2">
            <Switch
              id="include-background"
              checked={includeBackground}
              onCheckedChange={setIncludeBackground}
            />
            <Label htmlFor="include-background">Include background in export</Label>
          </div>

          {/* Format Selection */}
          <div>
            <label className="text-sm font-medium mb-2 block">Export Format</label>
            <div className="flex gap-2">
              <Button
                variant={exportFormat === 'png' ? "default" : "outline"}
                size="sm"
                onClick={() => setExportFormat('png')}
              >
                PNG
              </Button>
              <Button
                variant={exportFormat === 'jpg' ? "default" : "outline"}
                size="sm"
                onClick={() => setExportFormat('jpg')}
              >
                JPG
              </Button>
            </div>
          </div>

          {/* Quality Slider (JPG only) */}
          {exportFormat === 'jpg' && (
            <div>
              <label className="text-sm font-medium mb-2 block">
                Quality: {exportQuality}%
              </label>
              <Slider
                value={[exportQuality]}
                onValueChange={([value]) => setExportQuality(value)}
                min={50}
                max={100}
                step={5}
                className="w-full"
              />
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={handleFitToCanvas}
              className="flex-1"
            >
              Fit to Canvas
            </Button>
            {/* Export Button */}
            <Button
              onClick={handleExport}
              disabled={exporting}
              className="flex-1"
            >
              <Download className="h-4 w-4 mr-2" />
              {exporting ? 'Exporting...' : 'Export Image'}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
