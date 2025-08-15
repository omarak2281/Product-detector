import { motion } from 'framer-motion'
import { useState, useEffect } from 'react'
import { Upload, Search, Tag, Calendar, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { useStore } from '@/store/useStore'
import { apiService } from '@/services/api'
import { useToast } from '@/hooks/use-toast'

export default function LibraryPage() {
  const { backgrounds, setBackgrounds } = useStore()
  const { toast } = useToast()
  
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedTags, setSelectedTags] = useState<string[]>([])
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false)
  const [uploadFile, setUploadFile] = useState<File | null>(null)
  const [uploadName, setUploadName] = useState('')
  const [uploadTags, setUploadTags] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    loadBackgrounds()
  }, [])

  const loadBackgrounds = async () => {
    try {
      const data = await apiService.getBackgrounds()
      setBackgrounds(data)
    } catch (error) {
      console.error('Failed to load backgrounds:', error)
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
      
      await loadBackgrounds()
      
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

  const handleDelete = async (id: number) => {
    try {
      await apiService.deleteBackground(id)
      
      toast({
        title: "Background deleted!",
        description: "Background has been removed successfully.",
      })
      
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

  // Get all unique tags
  const allTags = Array.from(
    new Set(
      backgrounds.flatMap(bg => bg.tags.split(',').map(tag => tag.trim()).filter(Boolean))
    )
  ).sort()

  // Filter backgrounds based on search and tags
  const filteredBackgrounds = backgrounds.filter(background => {
    const matchesSearch = background.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         background.tags.toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchesTags = selectedTags.length === 0 || 
                       selectedTags.some(tag => background.tags.toLowerCase().includes(tag.toLowerCase()))
    
    return matchesSearch && matchesTags
  })

  const toggleTag = (tag: string) => {
    setSelectedTags(prev => 
      prev.includes(tag) 
        ? prev.filter(t => t !== tag)
        : [...prev, tag]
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
          <h1 className="text-3xl font-bold">Background Library</h1>
          <p className="text-muted-foreground">
            Manage your collection of backgrounds and templates
          </p>
        </div>
        
        <Dialog open={uploadDialogOpen} onOpenChange={setUploadDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Upload className="h-4 w-4 mr-2" />
              Upload Background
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

      {/* Search and Filters */}
      <Card>
        <CardContent className="p-6">
          <div className="space-y-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search backgrounds..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border rounded-md"
              />
            </div>

            {/* Tags Filter */}
            {allTags.length > 0 && (
              <div>
                <label className="text-sm font-medium mb-2 block flex items-center gap-2">
                  <Tag className="h-4 w-4" />
                  Filter by Tags
                </label>
                <div className="flex flex-wrap gap-2">
                  {allTags.map(tag => (
                    <Button
                      key={tag}
                      variant={selectedTags.includes(tag) ? "default" : "outline"}
                      size="sm"
                      onClick={() => toggleTag(tag)}
                      className="text-xs"
                    >
                      {tag}
                    </Button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Backgrounds Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold">
            Backgrounds ({filteredBackgrounds.length})
          </h2>
          {selectedTags.length > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSelectedTags([])}
            >
              Clear filters
            </Button>
          )}
        </div>

        {filteredBackgrounds.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center">
              <Upload className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-50" />
              <h3 className="text-lg font-medium mb-2">No backgrounds found</h3>
              <p className="text-muted-foreground mb-4">
                {searchTerm || selectedTags.length > 0 
                  ? "Try adjusting your search or filters"
                  : "Upload your first background to get started"
                }
              </p>
              {!searchTerm && selectedTags.length === 0 && (
                <Button onClick={() => setUploadDialogOpen(true)}>
                  <Upload className="h-4 w-4 mr-2" />
                  Upload Background
                </Button>
              )}
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filteredBackgrounds.map((background) => (
              <Card key={background.id} className="overflow-hidden group">
                <div className="relative">
                  <img
                    src={background.original_url}
                    alt={background.name}
                    className="w-full h-48 object-cover"
                  />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors" />
                  
                  {/* Delete Button */}
                  <Button
                    variant="destructive"
                    size="icon"
                    className="absolute top-2 right-2 h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
                    onClick={() => handleDelete(background.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
                
                <CardContent className="p-4">
                  <h3 className="font-medium mb-2 truncate">{background.name}</h3>
                  
                  {background.tags && (
                    <div className="flex flex-wrap gap-1 mb-2">
                      {background.tags.split(',').map((tag, index) => (
                        <span
                          key={index}
                          className="inline-block px-2 py-1 text-xs bg-muted rounded"
                        >
                          {tag.trim()}
                        </span>
                      ))}
                    </div>
                  )}
                  
                  <div className="flex items-center text-xs text-muted-foreground">
                    <Calendar className="h-3 w-3 mr-1" />
                    {new Date(background.created_at).toLocaleDateString()}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  )
}
