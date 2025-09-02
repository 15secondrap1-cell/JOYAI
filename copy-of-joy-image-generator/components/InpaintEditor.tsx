
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { generateImage } from '../services/geminiService';
import Spinner from './Spinner';

const InpaintEditor: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [prompt, setPrompt] = useState('');
  const [brushSize, setBrushSize] = useState(40);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resultImageUrl, setResultImageUrl] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imageRef = useRef<HTMLImageElement | null>(null);
  const isDrawing = useRef(false);
  const lastPoint = useRef<{ x: number; y: number } | null>(null);

  const resetCanvas = () => {
    if (imageRef.current && canvasRef.current) {
      const img = imageRef.current;
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        ctx.drawImage(img, 0, 0, img.naturalWidth, img.naturalHeight);
      }
    }
  };

  useEffect(() => {
    if (file && canvasRef.current) {
      const img = new Image();
      img.src = URL.createObjectURL(file);
      img.onload = () => {
        imageRef.current = img;
        resetCanvas();
      };
    }
  }, [file]);

  const getMousePos = (canvas: HTMLCanvasElement, evt: MouseEvent | TouchEvent) => {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    let clientX: number, clientY: number;

    if (evt instanceof MouseEvent) {
      clientX = evt.clientX;
      clientY = evt.clientY;
    } else {
      clientX = evt.touches[0].clientX;
      clientY = evt.touches[0].clientY;
    }

    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY,
    };
  };
  
  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!ctx || !canvas) return;

    const currentPoint = getMousePos(canvas, e.nativeEvent);
    
    ctx.globalCompositeOperation = 'destination-out';
    ctx.strokeStyle = 'rgba(0,0,0,1)';
    ctx.lineWidth = brushSize;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (lastPoint.current) {
      ctx.beginPath();
      ctx.moveTo(lastPoint.current.x, lastPoint.current.y);
      ctx.lineTo(currentPoint.x, currentPoint.y);
      ctx.stroke();
    }
    lastPoint.current = currentPoint;
  };

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    isDrawing.current = true;
    lastPoint.current = getMousePos(canvasRef.current!, e.nativeEvent);
  };

  const stopDrawing = () => {
    isDrawing.current = false;
    lastPoint.current = null;
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setResultImageUrl(null);
      setError(null);
    }
  };

  const handleGenerate = useCallback(async () => {
    if (!file || !prompt.trim() || !canvasRef.current) {
      setError('Ju lutem ngarkoni një imazh dhe shkruani një përshkrim.');
      return;
    }
    
    setIsLoading(true);
    setError(null);
    setResultImageUrl(null);

    canvasRef.current.toBlob(async (blob) => {
        if (!blob) {
            setError('Dështoi krijimi i imazhit të redaktuar.');
            setIsLoading(false);
            return;
        }
        
        const editedFile = new File([blob], file.name, { type: 'image/png' });
        
        try {
            const imageUrl = await generateImage({
                prompt,
                files: [editedFile],
                aspectRatio: '1:1', // Aspect ratio is ignored for image editing
            });
            setResultImageUrl(imageUrl);
        } catch (err: any) {
            setError(err.message || 'Ndodhi një gabim i papritur.');
        } finally {
            setIsLoading(false);
        }
    }, 'image/png');

  }, [file, prompt]);

  return (
    <div className="flex flex-col items-center gap-8 mt-4">
      <div className="w-full bg-white/60 p-8 rounded-2xl shadow-sm flex flex-col space-y-6">
        {/* Step 1: Upload */}
        <div>
          <label className="block text-md font-medium text-gray-700 mb-2">
            1. Ngarko Foton
          </label>
          <div className="relative cursor-pointer bg-[#F1F0EB]/50 rounded-lg p-6 flex flex-col items-center justify-center border-2 border-dashed border-gray-300 hover:border-[#EA8FB6] transition">
             <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" /></svg>
            <span className="mt-3 block text-md text-gray-600">{file ? file.name : 'Kliko për të ngarkuar'}</span>
            <input type="file" accept="image/*" onChange={handleFileChange} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
          </div>
        </div>

        {/* Step 2: Erase & Prompt */}
        {file && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Canvas Editor */}
            <div className="flex flex-col gap-4">
              <label className="block text-md font-medium text-gray-700">
                2. Fshij pjesën që dëshiron të ndryshosh
              </label>
              <div className="w-full aspect-auto bg-gray-200/50 rounded-lg overflow-hidden flex justify-center items-center">
                <canvas
                  ref={canvasRef}
                  onMouseDown={startDrawing}
                  onMouseMove={draw}
                  onMouseUp={stopDrawing}
                  onMouseLeave={stopDrawing}
                  onTouchStart={startDrawing}
                  onTouchMove={draw}
                  onTouchEnd={stopDrawing}
                  className="cursor-crosshair max-w-full max-h-full"
                  style={{ width: '100%', height: 'auto' }}
                />
              </div>
              <div className="flex items-center gap-3">
                <label htmlFor="brushSize" className="text-sm font-medium">Madhësia:</label>
                <input
                  id="brushSize"
                  type="range"
                  min="5"
                  max="200"
                  value={brushSize}
                  onChange={(e) => setBrushSize(Number(e.target.value))}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-[#EA8FB6]"
                />
              </div>
            </div>

            {/* Prompt & Generate Button */}
            <div className="flex flex-col gap-4">
              <div>
                <label htmlFor="inpaint-prompt" className="block text-md font-medium text-gray-700 mb-2">
                  3. Përshkruaj çfarë do të shtosh
                </label>
                <textarea
                  id="inpaint-prompt"
                  rows={5}
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="p.sh., vendos një vazo me lule, shto një kapele..."
                  className="w-full p-4 border border-gray-300 rounded-lg bg-[#F1F0EB]/50 focus:ring-2 focus:ring-[#EA8FB6] focus:border-[#EA8FB6] transition text-base"
                />
              </div>
              <div className="mt-auto">
                <button
                  onClick={handleGenerate}
                  disabled={isLoading}
                  className="w-full bg-[#EA8FB6] text-white font-bold py-4 px-6 rounded-lg hover:bg-opacity-90 transition-transform transform hover:scale-105 disabled:bg-pink-300 disabled:cursor-not-allowed disabled:scale-100 flex items-center justify-center text-lg"
                >
                  {isLoading && <Spinner />}
                  {isLoading ? 'Po krijohet...' : 'Gjenero'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Display Card */}
      <div className="w-full bg-white/60 rounded-2xl shadow-sm p-6 flex flex-col items-center justify-center min-h-[50vh]">
        {!isLoading && !resultImageUrl && !error && (
            <div className="text-center text-gray-500">
                <svg xmlns="http://www.w3.org/2000/svg" className="mx-auto h-16 w-16 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                <h3 className="mt-4 text-lg font-medium text-gray-900">Rezultati do të shfaqet këtu</h3>
            </div>
        )}
        {isLoading && (
            <div className="flex flex-col items-center">
                <Spinner large={true} />
                <p className="mt-6 text-gray-600 text-lg">Joy po krijon foton tende...</p>
            </div>
        )}
        {error && <p className="text-red-500 text-center text-lg">{error}</p>}
        {resultImageUrl && (
            <img
            src={resultImageUrl}
            alt="Generated by AI"
            className="max-w-full max-h-[45vh] object-contain rounded-lg animate-unblur"
            />
        )}
      </div>
    </div>
  );
};

export default InpaintEditor;