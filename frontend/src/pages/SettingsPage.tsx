import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Settings, Palette, Download, Sparkles, Save } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Select } from '@/components/ui/select'
import { useToast } from '@/hooks/use-toast'
import { useStore } from '@/store/useStore'

export default function SettingsPage() {
  const { toast } = useToast()
  const { 
    exportFormat, 
    exportQuality, 
    setExportFormat, 
    setExportQuality 
  } = useStore()
  
  const [aiEnabled, setAiEnabled] = useState(true)
  const [defaultPrompts, setDefaultPrompts] = useState<string[]>([])
  const [defaultStyles, setDefaultStyles] = useState<string[]>([])
  const [customPrompt, setCustomPrompt] = useState('')
  const [customStyle, setCustomStyle] = useState('')
  const [localTemplatesEnabled, setLocalTemplatesEnabled] = useState(true)
  const [aiBackgroundsEnabled, setAiBackgroundsEnabled] = useState(true)

  // Load default AI prompts and styles
  useEffect(() => {
    setDefaultPrompts([
      "modern studio backdrop",
      "soft gradient background", 
      "wooden table surface",
      "marble texture",
      "beach sunset",
      "forest nature",
      "corporate office",
      "minimalist white",
      "vintage paper",
      "glass surface"
    ])
    setDefaultStyles([
      "minimalist",
      "vintage", 
      "modern",
      "corporate",
      "artistic",
      "natural",
      "elegant",
      "casual"
    ])
  }, [])

  const handleSaveSettings = () => {
    localStorage.setItem('productshot-settings', JSON.stringify({
      aiEnabled,
      localTemplatesEnabled,
      aiBackgroundsEnabled,
      defaultPrompts,
      defaultStyles
    }))
    toast({
      title: "Settings saved!",
      description: "Your preferences have been saved successfully.",
    })
  }

  const addCustomPrompt = () => {
    if (customPrompt.trim() && !defaultPrompts.includes(customPrompt.trim())) {
      setDefaultPrompts([...defaultPrompts, customPrompt.trim()])
      setCustomPrompt('')
    }
  }

  const addCustomStyle = () => {
    if (customStyle.trim() && !defaultStyles.includes(customStyle.trim())) {
      setDefaultStyles([...defaultStyles, customStyle.trim()])
      setCustomStyle('')
    }
  }

  const removePrompt = (index: number) => {
    setDefaultPrompts(defaultPrompts.filter((_, i) => i !== index))
  }

  const removeStyle = (index: number) => {
    setDefaultStyles(defaultStyles.filter((_, i) => i !== index))
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-6"
    >
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold">Settings</h1>
        <p className="text-muted-foreground">
          Configure your ProductShot Studio preferences and AI settings
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* AI Background Generation Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Sparkles className="h-5 w-5" />
              <span>AI Background Generation</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <Label htmlFor="ai-enabled">Enable AI Background Generation</Label>
              <Switch
                id="ai-enabled"
                checked={aiEnabled}
                onCheckedChange={setAiEnabled}
              />
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="ai-backgrounds">Use AI-Generated Backgrounds</Label>
              <Switch
                id="ai-backgrounds"
                checked={aiBackgroundsEnabled}
                onCheckedChange={setAiBackgroundsEnabled}
                disabled={!aiEnabled}
              />
            </div>
            <div className="space-y-3">
              <Label>Default AI Prompts</Label>
              <div className="space-y-2">
                {defaultPrompts.map((prompt, index) => (
                  <div key={index} className="flex items-center space-x-2">
                    <Input
                      value={prompt}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                        const newPrompts = [...defaultPrompts]
                        newPrompts[index] = e.target.value
                        setDefaultPrompts(newPrompts)
                      }}
                      className="flex-1"
                    />
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => removePrompt(index)}
                    >
                      Remove
                    </Button>
                  </div>
                ))}
                <div className="flex space-x-2">
                  <Input
                    placeholder="Add new prompt..."
                    value={customPrompt}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setCustomPrompt(e.target.value)}
                  />
                  <Button onClick={addCustomPrompt} size="sm">
                    Add
                  </Button>
                </div>
              </div>
            </div>
            <div className="space-y-3">
              <Label>Default AI Styles</Label>
              <div className="space-y-2">
                {defaultStyles.map((style, index) => (
                  <div key={index} className="flex items-center space-x-2">
                    <Input
                      value={style}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                        const newStyles = [...defaultStyles]
                        newStyles[index] = e.target.value
                        setDefaultStyles(newStyles)
                      }}
                      className="flex-1"
                    />
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => removeStyle(index)}
                    >
                      Remove
                    </Button>
                  </div>
                ))}
                <div className="flex space-x-2">
                  <Input
                    placeholder="Add new style..."
                    value={customStyle}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setCustomStyle(e.target.value)}
                  />
                  <Button onClick={addCustomStyle} size="sm">
                    Add
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
        {/* Template & Background Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Palette className="h-5 w-5" />
              <span>Templates & Backgrounds</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <Label htmlFor="local-templates">Use Local Templates</Label>
              <Switch
                id="local-templates"
                checked={localTemplatesEnabled}
                onCheckedChange={setLocalTemplatesEnabled}
              />
            </div>
            <div className="space-y-3">
              <Label>Template Sources</Label>
              <div className="text-sm text-muted-foreground space-y-2">
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span>Built-in templates (always available)</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                  <span>User uploaded backgrounds</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                  <span>AI-generated backgrounds</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
        {/* Export Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Download className="h-5 w-5" />
              <span>Export Settings</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="export-format">Default Export Format</Label>
              <Select value={exportFormat} onValueChange={(value: string) => setExportFormat(value as 'png' | 'jpg')}>
                <option value="png">PNG (Transparent)</option>
                <option value="jpg">JPG (Compressed)</option>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="export-quality">Default Export Quality</Label>
              <div className="flex items-center space-x-2">
                <Input
                  id="export-quality"
                  type="range"
                  min="1"
                  max="100"
                  value={exportQuality}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setExportQuality(Number(e.target.value))}
                  className="flex-1"
                />
                <span className="text-sm font-medium w-12">{exportQuality}%</span>
              </div>
              <p className="text-xs text-muted-foreground">
                Higher quality = larger file size
              </p>
            </div>
            <div className="space-y-2">
              <Label>Export Presets</Label>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div className="p-2 bg-muted rounded">1:1 (1080×1080)</div>
                <div className="p-2 bg-muted rounded">4:5 (1080×1350)</div>
                <div className="p-2 bg-muted rounded">16:9 (1920×1080)</div>
                <div className="p-2 bg-muted rounded">Social (1200×628)</div>
              </div>
            </div>
          </CardContent>
        </Card>
        {/* General Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Settings className="h-5 w-5" />
              <span>General Settings</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Application Information</Label>
              <div className="text-sm text-muted-foreground space-y-1">
                <div>Version: 1.0.0</div>
                <div>Backend: FastAPI + Python</div>
                <div>Frontend: React + TypeScript</div>
                <div>AI: Hugging Face (Free)</div>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Storage</Label>
              <div className="text-sm text-muted-foreground space-y-1">
                <div>Uploads: /static/uploads/</div>
                <div>Outputs: /static/outputs/</div>
                <div>Backgrounds: /static/backgrounds/</div>
                <div>AI Generated: /static/generated_backgrounds/</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
      {/* Save Button */}
      <div className="flex justify-center">
        <Button onClick={handleSaveSettings} size="lg" className="px-8">
          <Save className="h-4 w-4 mr-2" />
          Save Settings
        </Button>
      </div>
    </motion.div>
  )
}
