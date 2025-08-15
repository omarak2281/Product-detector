import React, { useState, useEffect } from 'react'
import { Upload, Sparkles, Plus, Trash2, ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { useStore } from '@/store/useStore'
import { apiService, Template, Background } from '@/services/api'
import { useToast } from '@/hooks/use-toast'

export default function BackgroundPicker() {
  const { backgrounds, setBackgrounds, selectBackground } = useStore()
  const { toast } = useToast()
  
  const [templates, setTemplates] = useState<Template[]>([])
  const [loading, setLoading] = useState(false)
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false)
  const [aiDialogOpen, setAiDialogOpen] = useState(false)
  const [uploadFile, setUploadFile] = useState<File | null>(null)
  const [uploadName, setUploadName] = useState('')
  const [uploadTags, setUploadTags] = useState('')
  const [aiPrompt, setAiPrompt] = useState('')
  const [aiStyle, setAiStyle] = useState('')
  const [aiGenerating, setAiGenerating] = useState(false)

  // Load templates and backgrounds on mount
  useEffect(() => {
    loadTemplates()
    loadBackgrounds()
  }, [])

  const loadTemplates = async () => {
    try {
      const data = await apiService.getTemplates()
      setTemplates(data)
    } catch (error) {
      console.error('Failed to load templates:', error)
      // Set fallback templates if API fails - these will be replaced by Cloudinary templates
      setTemplates([
        { id: "wood", name: "Wood", url: "https://via.placeholder.com/300x300/8B4513/FFFFFF?text=Wood", type: "template" },
        { id: "studio-gray", name: "Studio Gray", url: "https://via.placeholder.com/300x300/808080/FFFFFF?text=Studio+Gray", type: "template" },
        { id: "gradient-peach", name: "Gradient Peach", url: "https://via.placeholder.com/300x300/FFB6C1/FFFFFF?text=Peach", type: "template" },
        { id: "gradient-mint", name: "Gradient Mint", url: "https://via.placeholder.com/300x300/98FB98/FFFFFF?text=Mint", type: "template" },
        { id: "marble", name: "Marble", url: "https://via.placeholder.com/300x300/F0F0F0/808080?text=Marble", type: "template" },
        { id: "paper", name: "Paper", url: "https://via.placeholder.com/300x300/F5F5DC/808080?text=Paper", type: "template" },
      ])
    }
  }

  const loadBackgrounds = async () => {
    try {
      const data = await apiService.getBackgrounds()
      setBackgrounds(data)
    } catch (error) {
      console.error('Failed to load backgrounds:', error)
      setBackgrounds([])
    }
  }

  const handleBackgroundSelect = (background: Template | Background, isTemplate = false) => {
    if (isTemplate) {
      const t = background as Template
      selectBackground(null, t.url)
    } else {
      const b = background as Background
      // Use original_url for backgrounds (thumbnails and selection)
      selectBackground(b.id, b.original_url)
    }
  }

  const handleUpload = async () => {
    if (!uploadFile) return

    try {
      setLoading(true)
      await apiService.uploadBackground(uploadFile, uploadName || undefined, uploadTags || undefined)
      
      toast({
        title: "Background uploaded!",
        description: "Your background has been saved successfully.",
      })
      
      // Reload backgrounds
      await loadBackgrounds()
      
      // Reset form
      setUploadFile(null)
      setUploadName('')
      setUploadTags('')
      setUploadDialogOpen(false)
      
    } catch (error) {
      console.error('Upload failed:', error)
      toast({
        title: "Upload failed",
        description: "Failed to upload background. Please try again.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteBackground = async (id: number) => {
    try {
      await apiService.deleteBackground(id)
      
      toast({
        title: "Background deleted!",
        description: "Background has been removed successfully.",
      })
      
      // Reload backgrounds
      await loadBackgrounds()
      
    } catch (error) {
      console.error('Delete failed:', error)
      toast({
        title: "Delete failed",
        description: "Failed to delete background. Please try again.",
        variant: "destructive",
      })
    }
  }

  const handleAIGenerate = async () => {
    if (!aiPrompt.trim()) return

    try {
      setAiGenerating(true)
      const results = await apiService.suggestBackgrounds({
        prompt: aiPrompt,
        style: aiStyle || undefined
      })
      
      if (results.length > 0) {
        // Reload from API so the new AI background appears in unified list
        await loadBackgrounds()
        // Select by URL (no id yet from suggest response)
        selectBackground(null, results[0].url)
        toast({
          title: "AI Background generated!",
          description: "Your AI-generated background is ready to use.",
        })
        setAiDialogOpen(false)
        setAiPrompt('')
        setAiStyle('')
      }
      
    } catch (error) {
      console.error('AI generation failed:', error)
      toast({
        title: "AI generation failed",
        description: "Failed to generate background. Please try again.",
        variant: "destructive",
      })
    } finally {
      setAiGenerating(false)
    }
  }

  // Horizontal scroll row with arrows when overflowing
  const ScrollableRow: React.FC<{ items: (Template | Background)[]; isTemplate?: boolean }> = ({ items, isTemplate = false }) => {
    const rowRef = React.useRef<HTMLDivElement | null>(null)
    const [hasOverflow, setHasOverflow] = React.useState(false)

    const measure = React.useCallback(() => {
      const el = rowRef.current
      if (!el) return
      setHasOverflow(el.scrollWidth > el.clientWidth + 2)
    }, [])

    React.useEffect(() => {
      measure()
      const onResize = () => measure()
      window.addEventListener('resize', onResize)
      return () => window.removeEventListener('resize', onResize)
    }, [measure, items.length])

    const scrollByAmount = (dir: -1 | 1) => {
      const el = rowRef.current
      if (!el) return
      const amount = Math.max(el.clientWidth * 0.6, 160)
      el.scrollBy({ left: dir * amount, behavior: 'smooth' })
    }

    return (
      <div className="relative">
        {hasOverflow && (
          <>
            {/* Edge gradients to hint scroll, non-blocking */}
            <div className="pointer-events-none absolute left-0 top-0 h-full w-8 bg-gradient-to-r from-white to-transparent z-10" />
            <div className="pointer-events-none absolute right-0 top-0 h-full w-8 bg-gradient-to-l from-white to-transparent z-10" />
            {/* Arrow buttons */}
            <button
              aria-label="Scroll left"
              className="absolute left-1 top-1/2 -translate-y-1/2 z-20 bg-white/90 hover:bg-white shadow rounded-full p-1"
              type="button"
              onClick={() => scrollByAmount(-1)}
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              aria-label="Scroll right"
              className="absolute right-1 top-1/2 -translate-y-1/2 z-20 bg-white/90 hover:bg-white shadow rounded-full p-1"
              type="button"
              onClick={() => scrollByAmount(1)}
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </>
        )}

        <div ref={rowRef} className="overflow-x-auto snap-x snap-proximity">
          <div className="flex gap-4 pl-10 pr-10">
            {items.map((item: any) => (
              <div key={item.id} className="group relative rounded-lg overflow-hidden border shadow-sm hover:shadow-md transition w-48 h-36 flex-shrink-0 snap-start">
                <button
                  className="block w-full h-full bg-muted"
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => handleBackgroundSelect(item, isTemplate)}
                >
                  <img
                    src={isTemplate ? item.url : item.original_url}
                    alt={item.name}
                    className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-[1.02]"
                    loading="lazy"
                  />
                </button>
                {/* Badge */}
                <div className="absolute top-2 left-2">
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-black/60 text-white uppercase tracking-wide">
                    {isTemplate ? 'Template' : ((item as Background).type || 'Saved')}
                  </span>
                </div>
                {/* Name bar with stronger contrast and tooltip */}
                <div className="absolute inset-x-0 bottom-0 px-2 pb-2 pt-6 bg-gradient-to-t from-black/70 via-black/30 to-transparent text-white">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] sm:text-xs font-semibold truncate" title={item.name}>{item.name}</span>
                    {!isTemplate && (
                      <Button
                        variant="destructive"
                        size="icon"
                        className="h-6 w-6 opacity-0 group-hover:opacity-100 transition"
                        onClick={() => handleDeleteBackground((item as Background).id)}
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }


  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>Backgrounds & Templates</CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="templates" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="templates">Templates</TabsTrigger>
              <TabsTrigger value="saved">Saved</TabsTrigger>
              <TabsTrigger value="ai">AI Generate</TabsTrigger>
            </TabsList>

            {/* Templates Tab */}
            <TabsContent value="templates" className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-medium">Starter Templates</h3>
              </div>
              {templates.length > 0 ? (
                <ScrollableRow items={templates} isTemplate />
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <p>No templates available</p>
                </div>
              )}
            </TabsContent>

            {/* Saved Backgrounds Tab */}
            <TabsContent value="saved" className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-medium">Your Backgrounds</h3>
                <Dialog open={uploadDialogOpen} onOpenChange={setUploadDialogOpen}>
                  <DialogTrigger asChild>
                    <Button size="sm">
                      <Plus className="h-4 w-4 mr-2" />
                      Upload
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Upload Background</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div>
                        <label className="text-sm font-medium mb-2 block">Image File</label>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => setUploadFile(e.target.files?.[0] || null)}
                          className="w-full"
                        />
                      </div>
                      <div>
                        <label className="text-sm font-medium mb-2 block">Name (optional)</label>
                        <input
                          type="text"
                          value={uploadName}
                          onChange={(e) => setUploadName(e.target.value)}
                          placeholder="Background name"
                          className="w-full px-3 py-2 border rounded-md"
                        />
                      </div>
                      <div>
                        <label className="text-sm font-medium mb-2 block">Tags (optional)</label>
                        <input
                          type="text"
                          value={uploadTags}
                          onChange={(e) => setUploadTags(e.target.value)}
                          placeholder="studio, gradient, wood"
                          className="w-full px-3 py-2 border rounded-md"
                        />
                      </div>
                      <Button
                        onClick={handleUpload}
                        disabled={!uploadFile || loading}
                        className="w-full"
                      >
                        <Upload className="h-4 w-4 mr-2" />
                        {loading ? 'Uploading...' : 'Upload Background'}
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
              {backgrounds.length > 0 ? (
                <ScrollableRow items={backgrounds} />
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <p>No backgrounds uploaded yet</p>
                  <p className="text-xs mt-1">Upload your first background to get started</p>
                </div>
              )}
            </TabsContent>

            {/* AI Generation Tab */}
            <TabsContent value="ai" className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-medium">AI Background Generation</h3>
                <Dialog open={aiDialogOpen} onOpenChange={setAiDialogOpen}>
                  <DialogTrigger asChild>
                    <Button size="sm">
                      <Sparkles className="h-4 w-4 mr-2" />
                      Generate
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Generate AI Background</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div>
                        <label className="text-sm font-medium mb-2 block">Prompt</label>
                        <input
                          type="text"
                          value={aiPrompt}
                          onChange={(e) => setAiPrompt(e.target.value)}
                          placeholder="e.g., modern studio backdrop, soft lighting"
                          className="w-full px-3 py-2 border rounded-md"
                        />
                      </div>
                      <div>
                        <label className="text-sm font-medium mb-2 block">Style (optional)</label>
                        <input
                          type="text"
                          value={aiStyle}
                          onChange={(e) => setAiStyle(e.target.value)}
                          placeholder="e.g., minimalist, vintage, corporate"
                          className="w-full px-3 py-2 border rounded-md"
                        />
                      </div>
                      <Button
                        onClick={handleAIGenerate}
                        disabled={!aiPrompt.trim() || aiGenerating}
                        className="w-full"
                      >
                        <Sparkles className="h-4 w-4 mr-2" />
                        {aiGenerating ? 'Generating...' : 'Generate Background'}
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
              {/* List AI-generated backgrounds */}
              <div className="space-y-2">
                <h3 className="text-sm font-medium">AI Results</h3>
                {backgrounds.filter((b) => b.type === 'ai').length > 0 ? (
                  <ScrollableRow items={backgrounds.filter((b) => b.type === 'ai')} />
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    <Sparkles className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>No AI backgrounds yet</p>
                    <p className="text-xs mt-1">Generate one to see it here</p>
                  </div>
                )}
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  )
}
