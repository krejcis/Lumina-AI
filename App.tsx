import React, { useState, useRef, useEffect } from 'react';
import { Upload, Image as ImageIcon, Sparkles, Wand2, ChevronRight, AlertCircle, RefreshCw } from 'lucide-react';
import { ImageComparison } from './components/ImageComparison';
import { ChatInterface } from './components/ChatInterface';
import { generateRoomDesign, initializeChat } from './services/geminiService';
import { AppState, DesignStyle } from './types';

const STYLES: DesignStyle[] = [
  { id: 'scandi', name: 'Scandinavian', prompt: 'Redesign this room in a clean, bright Scandinavian style with light wood textures, white walls, and cozy neutral textiles. Photorealistic, high quality.', previewColor: 'bg-stone-100' },
  { id: 'mcm', name: 'Mid-Century', prompt: 'Redesign this room in Mid-Century Modern style with teak furniture, organic curves, and olive green accents. Photorealistic, high quality.', previewColor: 'bg-amber-100' },
  { id: 'industrial', name: 'Industrial', prompt: 'Redesign this room in Industrial style with exposed brick, metal accents, leather furniture, and raw materials. Photorealistic, high quality.', previewColor: 'bg-zinc-200' },
  { id: 'boho', name: 'Bohemian', prompt: 'Redesign this room in Bohemian style with plants, layered rugs, eclectic patterns, and warm earth tones. Photorealistic, high quality.', previewColor: 'bg-orange-100' },
  { id: 'minimal', name: 'Minimalist', prompt: 'Redesign this room in ultra-Minimalist style, monochrome palette, decluttered, sleek lines and modern lighting. Photorealistic, high quality.', previewColor: 'bg-gray-100' },
];

function App() {
  const [appState, setAppState] = useState<AppState>(AppState.UPLOAD);
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [activeStyle, setActiveStyle] = useState<string>('scandi');
  const [refinePrompt, setRefinePrompt] = useState('');
  const [error, setError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // Initialize chat when app loads
    initializeChat("You are a helpful interior design assistant. You have access to the user's design context. When they ask about items in the generated images, suggest real-world types of furniture or decor that match the style.");
  }, []);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setOriginalImage(reader.result as string);
        setAppState(AppState.DESIGN);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGenerate = async (styleId: string) => {
    if (!originalImage) return;
    
    setActiveStyle(styleId);
    setIsGenerating(true);
    setError(null);
    
    const style = STYLES.find(s => s.id === styleId);
    
    try {
      const result = await generateRoomDesign(originalImage, style?.prompt || '');
      setGeneratedImage(result);
    } catch (err) {
      setError("Failed to generate design. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleRefine = async () => {
    if (!generatedImage && !originalImage) return;
    if (!refinePrompt.trim()) return;

    setIsGenerating(true);
    setError(null);

    try {
      // Use the currently visible generated image as the base for refinement if available, otherwise original
      const baseImage = generatedImage || originalImage;
      if (!baseImage) return;

      const result = await generateRoomDesign(baseImage, `Edit this image: ${refinePrompt}. Keep the main structure but apply the requested changes. Photorealistic.`);
      setGeneratedImage(result);
      setRefinePrompt('');
    } catch (err) {
      setError("Failed to refine design.");
    } finally {
      setIsGenerating(false);
    }
  };

  // Initial generation when entering design mode if no image generated yet
  useEffect(() => {
    if (appState === AppState.DESIGN && originalImage && !generatedImage && !isGenerating) {
        handleGenerate(activeStyle);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [appState, originalImage]);


  return (
    <div className="min-h-screen flex flex-col font-sans">
      {/* Header */}
      <header className="bg-white border-b border-stone-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-gradient-to-tr from-emerald-500 to-teal-400 text-white p-2 rounded-lg">
              <Sparkles size={20} />
            </div>
            <span className="font-bold text-xl tracking-tight text-stone-800">Lumina<span className="text-emerald-600">AI</span></span>
          </div>
          {appState === AppState.DESIGN && (
            <button 
              onClick={() => {
                setAppState(AppState.UPLOAD);
                setGeneratedImage(null);
                setOriginalImage(null);
              }}
              className="text-sm font-medium text-stone-500 hover:text-stone-800 transition-colors"
            >
              Start Over
            </button>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 bg-stone-50">
        {appState === AppState.UPLOAD ? (
          <div className="max-w-4xl mx-auto px-4 py-20 text-center">
            <h1 className="text-5xl font-bold text-stone-900 mb-6 tracking-tight">
              Reimagine your space in seconds.
            </h1>
            <p className="text-xl text-stone-600 mb-12 max-w-2xl mx-auto">
              Upload a photo of your room and let our AI interior designer generate stunning makeovers in any style you choose.
            </p>
            
            <div 
              className="border-4 border-dashed border-stone-200 bg-white rounded-3xl p-12 max-w-xl mx-auto cursor-pointer hover:border-emerald-400 hover:bg-emerald-50/30 transition-all group"
              onClick={() => fileInputRef.current?.click()}
            >
              <div className="w-20 h-20 bg-stone-100 rounded-full flex items-center justify-center mx-auto mb-6 group-hover:bg-emerald-100 transition-colors">
                <Upload className="text-stone-400 group-hover:text-emerald-600" size={32} />
              </div>
              <h3 className="text-xl font-semibold text-stone-800 mb-2">Upload your room photo</h3>
              <p className="text-stone-500">JPG, PNG up to 10MB</p>
              <input 
                type="file" 
                ref={fileInputRef} 
                className="hidden" 
                accept="image/*"
                onChange={handleFileUpload}
              />
            </div>
            
            <div className="mt-12 flex justify-center gap-8 opacity-50 grayscale hover:grayscale-0 transition-all duration-500">
                {/* Decorative thumbnails mimicking "past designs" */}
                <div className="w-32 h-24 bg-stone-200 rounded-lg transform -rotate-6"></div>
                <div className="w-32 h-24 bg-stone-300 rounded-lg transform rotate-3 z-10"></div>
                <div className="w-32 h-24 bg-stone-200 rounded-lg transform -rotate-3"></div>
            </div>
          </div>
        ) : (
          <div className="max-w-7xl mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8 h-[calc(100vh-4rem)]">
            
            {/* Left Column: Visualizer & Controls (8 cols) */}
            <div className="lg:col-span-8 flex flex-col gap-6 h-full overflow-y-auto pb-8 scrollbar-hide">
              
              {/* Style Carousel */}
              <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide snap-x">
                {STYLES.map((style) => (
                  <button
                    key={style.id}
                    onClick={() => handleGenerate(style.id)}
                    className={`shrink-0 snap-start flex flex-col items-center gap-2 p-1 rounded-xl transition-all ${
                      activeStyle === style.id ? 'opacity-100 scale-105' : 'opacity-60 hover:opacity-100'
                    }`}
                  >
                    <div className={`w-24 h-16 rounded-lg shadow-sm border-2 ${style.previewColor} ${
                      activeStyle === style.id ? 'border-emerald-500' : 'border-transparent'
                    }`}></div>
                    <span className="text-xs font-semibold text-stone-700">{style.name}</span>
                  </button>
                ))}
              </div>

              {/* Main Visualizer Area */}
              <div className="relative w-full rounded-2xl overflow-hidden shadow-2xl bg-stone-200 border border-stone-200 aspect-video group">
                {originalImage && (
                    isGenerating ? (
                        <div className="absolute inset-0 flex flex-col items-center justify-center bg-stone-50 z-20">
                            <div className="w-16 h-16 border-4 border-emerald-100 border-t-emerald-500 rounded-full animate-spin mb-4"></div>
                            <p className="text-stone-600 font-medium animate-pulse">Dreaming up a new design...</p>
                        </div>
                    ) : generatedImage ? (
                        <ImageComparison beforeImage={originalImage} afterImage={generatedImage} />
                    ) : (
                        <img src={originalImage} alt="Original" className="w-full h-full object-cover" />
                    )
                )}
                
                {error && (
                    <div className="absolute top-4 left-4 right-4 bg-red-50 text-red-600 p-3 rounded-lg flex items-center gap-2 text-sm z-30 shadow-lg border border-red-100">
                        <AlertCircle size={16} />
                        {error}
                    </div>
                )}
              </div>

              {/* "Magic Edit" Bar */}
              <div className="bg-white p-2 rounded-full shadow-lg border border-stone-200 flex items-center gap-2 max-w-2xl w-full mx-auto">
                <div className="pl-4 text-stone-400">
                    <Wand2 size={20} />
                </div>
                <input 
                    type="text"
                    value={refinePrompt}
                    onChange={(e) => setRefinePrompt(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleRefine()}
                    placeholder="Refine the visual (e.g., 'Make the rug blue', 'Add a plant')"
                    className="flex-1 bg-transparent border-none focus:ring-0 text-sm py-2 px-2 text-stone-800 placeholder-stone-400"
                />
                <button 
                    onClick={handleRefine}
                    disabled={isGenerating || !refinePrompt}
                    className="bg-stone-900 text-white rounded-full p-2 hover:bg-stone-700 transition-colors disabled:opacity-50"
                >
                    <ChevronRight size={20} />
                </button>
              </div>

              <div className="text-center">
                  <p className="text-xs text-stone-400">
                      Powered by Gemini 2.5 Flash Image. Use the chat on the right for shopping links.
                  </p>
              </div>
            </div>

            {/* Right Column: Chat (4 cols) */}
            <div className="lg:col-span-4 h-full min-h-[500px]">
              <ChatInterface currentStyle={STYLES.find(s => s.id === activeStyle)?.name || 'Custom'} />
            </div>

          </div>
        )}
      </main>
    </div>
  );
}

export default App;
