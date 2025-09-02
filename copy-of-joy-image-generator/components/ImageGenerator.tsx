
import React, { useState, useCallback } from 'react';
import { AspectRatio } from '../types';
import ImageUploader from './ImageUploader';
import AspectRatioSelector from './AspectRatioSelector';
import Spinner from './Spinner';
import { generateImage } from '../services/geminiService';

type DownloadFormat = 'jpeg' | 'png' | 'webp';

const ImageGenerator: React.FC = () => {
  const [prompt, setPrompt] = useState<string>('');
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('1:1');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [generatedImageUrl, setGeneratedImageUrl] = useState<string | null>(null);
  const [downloadFormat, setDownloadFormat] = useState<DownloadFormat>('jpeg');

  const handleGenerate = useCallback(async () => {
    if (!prompt.trim()) {
      setError('Ju lutem shkruani një përshkrim. Përshkrimi është i nevojshëm si për gjenerim ashtu edhe për redaktim.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setGeneratedImageUrl(null);

    try {
      const imageUrl = await generateImage({
        prompt,
        files: uploadedFiles,
        aspectRatio,
      });
      setGeneratedImageUrl(imageUrl);
    } catch (err: any) {
      setError(err.message || 'Ndodhi një gabim i papritur.');
    } finally {
      setIsLoading(false);
    }
  }, [prompt, uploadedFiles, aspectRatio]);

  const handleDownload = useCallback(() => {
    if (!generatedImageUrl) return;

    const image = new Image();
    image.crossOrigin = 'anonymous';
    image.src = generatedImageUrl;

    image.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = image.width;
      canvas.height = image.height;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      
      ctx.drawImage(image, 0, 0);
      
      const mimeType = `image/${downloadFormat}`;
      const dataUrl = canvas.toDataURL(mimeType, 1.0);

      const link = document.createElement('a');
      link.href = dataUrl;
      link.download = `joy-image.${downloadFormat}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    };
  }, [generatedImageUrl, downloadFormat]);

  const hasUploadedImages = uploadedFiles.length > 0;

  return (
    <div className="flex flex-col items-center gap-8 mt-4">
      {/* Controls Card */}
      <div className="w-full bg-white/60 p-8 rounded-2xl shadow-sm flex flex-col space-y-8">
        {/* Prompt */}
        <div>
          <label htmlFor="prompt" className="block text-md font-medium text-gray-700 mb-2">
            1. Përshkruaj vizionin tënd
          </label>
          <textarea
            id="prompt"
            rows={5}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="p.sh., Ndrysho ngjyrat e fotografisë tuaj, fshij personat e padëshiruar... Joy po pret për gjenerimin tënd!"
            className="w-full p-4 border border-gray-300 rounded-lg bg-[#F1F0EB]/50 focus:ring-2 focus:ring-[#EA8FB6] focus:border-[#EA8FB6] transition text-base"
          />
        </div>

        {/* Uploader & Aspect Ratio in a grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div>
            <h3 className="block text-md font-medium text-gray-700 mb-2">
              2. Shto imazhe reference (opsionale)
            </h3>
            <ImageUploader onFilesChange={setUploadedFiles} />
          </div>

          <div className="flex flex-col">
            <div>
                <h3 className="block text-md font-medium text-gray-700 mb-2">
                3. Zgjidh formatin
                </h3>
                <AspectRatioSelector
                value={aspectRatio}
                onChange={setAspectRatio}
                disabled={hasUploadedImages}
                />
                {hasUploadedImages && <p className="text-sm text-gray-500 mt-2">Formati përcaktohet nga imazhet e ngarkuara.</p>}
            </div>
            {/* Generate Button */}
            <div className="mt-auto pt-6">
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
      </div>

      {/* Display Card */}
      <div className="w-full bg-white/60 rounded-2xl shadow-sm p-6 flex flex-col items-center justify-center min-h-[60vh]">
        {!isLoading && !generatedImageUrl && !error && (
          <div className="text-center text-gray-500">
            <svg xmlns="http://www.w3.org/2000/svg" className="mx-auto h-16 w-16 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
            <h3 className="mt-4 text-lg font-medium text-gray-900">Krijimi juaj do të shfaqet këtu</h3>
            <p className="mt-2 text-md text-gray-500">Lëshoje imagjinatën!</p>
          </div>
        )}
        {isLoading && (
          <div className="flex flex-col items-center">
            <Spinner large={true} />
            <p className="mt-6 text-gray-600 text-lg">Joy po krijon foton tende...</p>
          </div>
        )}
        {error && <p className="text-red-500 text-center text-lg">{error}</p>}
        {generatedImageUrl && (
          <div className="flex flex-col items-center gap-4">
            <img
              src={generatedImageUrl}
              alt="Generated by AI"
              className="max-w-full max-h-[55vh] object-contain rounded-lg animate-unblur"
            />
            <div className="flex items-center gap-3">
              <button
                onClick={handleDownload}
                className="bg-[#EA8FB6] text-white font-semibold py-2 px-5 rounded-lg hover:bg-opacity-90 transition"
              >
                Shkarko Imazhin
              </button>
              <select
                value={downloadFormat}
                onChange={(e) => setDownloadFormat(e.target.value as DownloadFormat)}
                className="bg-gray-200 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-[#EA8FB6] focus:border-[#EA8FB6] block p-2.5"
              >
                <option value="jpeg">JPEG</option>
                <option value="png">PNG</option>
                <option value="webp">WEBP</option>
              </select>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ImageGenerator;
