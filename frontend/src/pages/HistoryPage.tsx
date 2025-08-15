import { motion } from 'framer-motion'
// no local state needed currently
import { History, Download, Trash2, RotateCcw, Calendar } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useStore } from '@/store/useStore'
import { useToast } from '@/hooks/use-toast'

export default function HistoryPage() {
  const { compositions, clearCompositions } = useStore()
  const { toast } = useToast()

  const handleReopen = (compositionId: string) => {
    const composition = compositions.find(c => c.id === compositionId)
    if (!composition) return

    // TODO: Implement reopening composition in canvas
    toast({
      title: "Feature coming soon",
      description: "Reopening compositions will be available in the next update.",
    })
  }

  const handleDownload = (compositionId: string) => {
    const composition = compositions.find(c => c.id === compositionId)
    if (!composition?.downloadUrl) return

    const link = document.createElement('a')
    link.href = composition.downloadUrl
    link.download = `productshot-${compositionId}.${composition.exportFormat}`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)

    toast({
      title: "Download started!",
      description: "Your image is being downloaded.",
    })
  }

  const handleClearHistory = () => {
    clearCompositions()
    toast({
      title: "History cleared!",
      description: "All composition history has been removed.",
    })
  }

  if (compositions.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-center py-12"
      >
        <History className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-50" />
        <h1 className="text-3xl font-bold mb-2">No History Yet</h1>
        <p className="text-muted-foreground mb-6">
          Your composition history will appear here after you export your first image.
        </p>
        <Button asChild>
          <a href="/">Start Creating</a>
        </Button>
      </motion.div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-6"
    >
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Composition History</h1>
          <p className="text-muted-foreground">
            View and reuse your previous compositions
          </p>
        </div>
        
        <Button
          variant="outline"
          onClick={handleClearHistory}
          className="text-destructive hover:text-destructive"
        >
          <Trash2 className="h-4 w-4 mr-2" />
          Clear History
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {compositions.map((composition) => (
          <Card key={composition.id} className="overflow-hidden">
            <div className="relative">
              {/* Preview: show product image as placeholder preview */}
              <div className="w-full h-48 bg-muted flex items-center justify-center overflow-hidden">
                {composition.productUrl ? (
                  <img
                    src={composition.productUrl}
                    alt="Product preview"
                    className="w-full h-full object-contain"
                    loading="lazy"
                  />
                ) : (
                  <div className="text-center text-muted-foreground">
                    <Download className="h-12 w-12 mx-auto mb-2 opacity-50" />
                    <p className="text-sm">Preview not available</p>
                  </div>
                )}
              </div>
              
              {/* Composition Info Overlay */}
              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-4">
                <div className="text-white text-sm">
                  <p className="font-medium">{composition.exportFormat.toUpperCase()}</p>
                  <p>{composition.canvas.width} × {composition.canvas.height}</p>
                </div>
              </div>
            </div>
            
            <CardContent className="p-4">
              <div className="space-y-3">
                {/* Canvas Settings Summary */}
                <div className="space-y-2">
                  <h3 className="font-medium text-sm">Canvas Settings</h3>
                  <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground">
                    <div>Scale: {composition.canvas.scale.toFixed(2)}x</div>
                    <div>Rotation: {composition.canvas.rotation.toFixed(0)}°</div>
                    <div>X: {composition.canvas.x}</div>
                    <div>Y: {composition.canvas.y}</div>
                  </div>
                </div>

                {/* Shadow Settings */}
                <div className="space-y-2">
                  <h3 className="font-medium text-sm">Shadow</h3>
                  <div className="grid grid-cols-3 gap-2 text-xs text-muted-foreground">
                    <div>Blur: {composition.canvas.shadow.blur}</div>
                    <div>Opacity: {composition.canvas.shadow.opacity.toFixed(2)}</div>
                    <div>Offset: {composition.canvas.shadow.offset}</div>
                  </div>
                </div>

                {/* Export Settings */}
                <div className="space-y-2">
                  <h3 className="font-medium text-sm">Export</h3>
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>Format: {composition.exportFormat.toUpperCase()}</span>
                    {composition.exportFormat === 'jpg' && (
                      <span>Quality: {composition.exportQuality}%</span>
                    )}
                  </div>
                </div>

                {/* Date */}
                <div className="flex items-center text-xs text-muted-foreground">
                  <Calendar className="h-3 w-3 mr-1" />
                  {new Date(composition.createdAt as unknown as string).toLocaleDateString()}
                </div>

                {/* Actions */}
                <div className="flex gap-2 pt-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleReopen(composition.id)}
                    className="flex-1"
                  >
                    <RotateCcw className="h-3 w-3 mr-2" />
                    Reopen
                  </Button>
                  
                  {composition.downloadUrl && (
                    <Button
                      size="sm"
                      onClick={() => handleDownload(composition.id)}
                      className="flex-1"
                    >
                      <Download className="h-3 w-3 mr-2" />
                      Download
                    </Button>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Quick Stats */}
      <Card>
        <CardHeader>
          <CardTitle>History Summary</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            <div>
              <div className="text-2xl font-bold text-primary">{compositions.length}</div>
              <div className="text-sm text-muted-foreground">Total Compositions</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-green-600">
                {compositions.filter(c => c.exportFormat === 'png').length}
              </div>
              <div className="text-sm text-muted-foreground">PNG Exports</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-blue-600">
                {compositions.filter(c => c.exportFormat === 'jpg').length}
              </div>
              <div className="text-sm text-muted-foreground">JPG Exports</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-purple-600">
                {compositions.length > 0 ? 
                  new Date(compositions[0].createdAt).toLocaleDateString() : 
                  'N/A'
                }
              </div>
              <div className="text-sm text-muted-foreground">Latest Export</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  )
}
