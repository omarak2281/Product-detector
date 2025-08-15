import { useCallback, useState } from 'react'
import { useDropzone } from 'react-dropzone'
import { Upload, X, Image as ImageIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent } from '@/components/ui/card'
import { useStore } from '@/store/useStore'
import { formatFileSize, generateId } from '@/lib/utils'
import { apiService } from '@/services/api'
import { useToast } from '@/hooks/use-toast'

export default function UploadDropzone() {
  const { addProductImage, updateProductImage, removeProductImage, productImages, selectProduct, selectedProductId } = useStore()
  const { toast } = useToast()
  const [processing, setProcessing] = useState<string | null>(null)

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    for (const file of acceptedFiles) {
      const imageId = generateId()
      
      // Add to store immediately for UI feedback
      addProductImage({
        id: imageId,
        url: URL.createObjectURL(file),
        name: file.name,
        size: file.size,
      })

      try {
        setProcessing(imageId)
        
        // Remove background using Cloudinary backend
        const result = await apiService.removeBackground(file)

        // Update existing image with Cloudinary URLs and backend product ID
        updateProductImage(imageId, {
          url: result.original_image_url,
          processedUrl: result.processed_image_url,
          selectedVariant: 'processed',
          productId: result.product_id
        })

        // Select this product so it appears on the canvas immediately
        selectProduct(imageId)

        toast({
          title: "Background removed!",
          description: `${file.name} has been processed and saved to Cloudinary.`,
        })
      } catch (error) {
        console.error('Background removal failed:', error)
        toast({
          title: "Processing failed",
          description: `Failed to remove background from ${file.name}.`,
          variant: "destructive",
        })
        
        // Remove failed image
        removeProductImage(imageId)
      } finally {
        setProcessing(null)
      }
    }
  }, [addProductImage, updateProductImage, removeProductImage, toast, selectProduct])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.png', '.jpg', '.jpeg']
    },
    maxSize: 15 * 1024 * 1024, // 15MB
    multiple: true
  })

  const handleRemove = (id: string) => {
    removeProductImage(id)
  }

  const handleSelectVariant = (id: string, variant: 'original' | 'processed') => {
    updateProductImage(id, { selectedVariant: variant })
    selectProduct(id)
  }

  const handleRename = (id: string, value: string) => {
    // Trim and limit length, keep extension off the display name
    const trimmed = value.trim().slice(0, 80)
    updateProductImage(id, { name: trimmed || 'Untitled' })
  }

  return (
    <div className="space-y-4">
      {/* Dropzone */}
      <Card>
        <CardContent className="p-6">
          <div
            {...getRootProps()}
            className={`
              border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors
              ${isDragActive 
                ? 'border-primary bg-primary/5' 
                : 'border-muted-foreground/25 hover:border-primary/50 hover:bg-muted/50'
              }
            `}
          >
            <input {...getInputProps()} />
            <Upload className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
            <p className="text-lg font-medium mb-2">
              {isDragActive ? 'Drop images here' : 'Drag & drop product images'}
            </p>
            <p className="text-sm text-muted-foreground">
              PNG, JPG up to 15MB. Background will be automatically removed and saved to Cloudinary.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Uploaded Images */}
      {productImages.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-lg font-medium">Uploaded Images</h3>
          <div className="grid grid-cols-1 gap-4">
            {productImages.map((image) => (
              <Card
                key={image.id}
                className={`transition-shadow cursor-pointer ${selectedProductId === image.id ? 'ring-2 ring-primary' : 'hover:shadow-md'}`}
                onClick={() => selectProduct(image.id)}
              >
                <CardContent className="p-3">
                  <div className="flex items-start gap-4">
                    {/* Thumbnail */}
                    <div className="relative shrink-0">
                      <img
                        src={image.selectedVariant === 'processed' && image.processedUrl ? image.processedUrl : image.url}
                        alt={image.name}
                        className="w-24 h-24 object-cover rounded-md border"
                      />
                      {/* Variant badge */}
                      <div className="absolute -top-2 -left-2">
                        <span className="px-2 py-0.5 text-[10px] rounded bg-black/60 text-white">
                          {image.selectedVariant === 'processed' ? 'Background Removed' : 'Original'}
                        </span>
                      </div>
                      {/* Remove */}
                      <Button
                        variant="destructive"
                        size="icon"
                        className="absolute -top-2 -right-2 h-6 w-6"
                        onClick={(e) => { e.stopPropagation(); handleRemove(image.id) }}
                        disabled={processing === image.id}
                      >
                        <X className="h-3 w-3" />
                      </Button>
                      {processing === image.id && (
                        <div className="absolute inset-0 bg-background/80 flex items-center justify-center rounded-md">
                          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
                        </div>
                      )}
                    </div>

                    {/* Details */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 min-w-0 w-full">
                          <ImageIcon className="h-4 w-4 text-muted-foreground" />
                          <Input
                            value={image.name}
                            onChange={(e) => handleRename(image.id, e.target.value)}
                            onClick={(e) => e.stopPropagation()}
                            className="h-8 text-sm font-medium truncate w-full max-w-[260px]"
                            placeholder="Product name"
                          />
                        </div>
                        <span className="text-xs text-muted-foreground ml-2 shrink-0">
                          {formatFileSize(image.size)}
                        </span>
                      </div>

                      {image.processedUrl && (
                        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                          <div className="text-xs text-green-600">✓ Background removed & saved to Cloudinary</div>
                          <div className="flex flex-wrap gap-2 justify-end">
                            <Button
                              type="button"
                              variant={image.selectedVariant === 'original' ? 'default' : 'outline'}
                              size="sm"
                              className="h-8 px-2 text-xs min-w-[92px]"
                              onClick={(e) => { e.stopPropagation(); handleSelectVariant(image.id, 'original') }}
                            >
                              Original
                            </Button>
                            <Button
                              type="button"
                              variant={image.selectedVariant === 'processed' ? 'default' : 'outline'}
                              size="sm"
                              className="h-8 px-2 text-xs min-w-[92px]"
                              onClick={(e) => { e.stopPropagation(); handleSelectVariant(image.id, 'processed') }}
                            >
                              Transparent
                            </Button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
