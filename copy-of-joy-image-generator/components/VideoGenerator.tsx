
import React, { useState, useCallback } from 'react';
import ImageUploader from './ImageUploader';
import Spinner from './Spinner';
import { generateVideo } from '../services/geminiService';

const VideoGenerator: React.FC = () => {
  const [prompt, setPrompt] = useState<string>('');
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [duration, setDuration] = useState<5 | 10>(5);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [loadingMessage, setLoadingMessage] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [generatedVideoUrl, setGeneratedVideoUrl] = useState<string | null>(null);

  const handleFilesChange = (files: File[]) => {
    setUploadedFile(files.length > 0 ? files[0] : null);
  };

  const handleGenerate = useCallback(async () => {
    if (!prompt.trim() || !uploadedFile) {
      setError('Ju lutem shkruani një përshkrim dhe ngarkoni një imazh.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setGeneratedVideoUrl(null);
    setLoadingMessage('Po fillon procesi...');

    try {
      const videoUrl = await generateVideo({
        prompt,
        file: uploadedFile,
        onProgress: setLoadingMessage,
      });
      setGeneratedVideoUrl(videoUrl);
    } catch (err: any) {
      setError(err.message || 'Ndodhi një gabim i papritur gjatë gjenerimit të videos.');
    } finally {
      setIsLoading(false);
    }
  }, [prompt, uploadedFile, duration]);

  return (
    <div className="flex flex-col items-center gap-8 mt-4">
      {/* Controls Card */}
      <div className="w-full bg-white/60 p-8 rounded-2xl shadow-sm flex flex-col space-y-8">
        {/* Prompt */}
        <div>
          <label htmlFor="prompt" className="block text-md font-medium text-gray-700 mb-2">
            1. Përshkruaj animacionin
          </label>
          <textarea
            id="prompt"
            rows={4}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="p.sh., një fllad i lehtë lëviz gjethet, kamera zmadhohet ngadalë..."
            className="w-full p-4 border border-gray-300 rounded-lg bg-[#F1F0EB]/50 focus:ring-2 focus:ring-[#EA8FB6] focus:border-[#EA8FB6] transition text-base"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div>
            <h3 className="block text-md font-medium text-gray-700 mb-2">
              2. Ngarko imazhin për animim
            </h3>
            <ImageUploader onFilesChange={handleFilesChange} singleFile={true} />
          </div>

          <div className="flex flex-col">
            <div>
              <h3 className="block text-md font-medium text-gray-700 mb-2">
                3. Zgjidh kohëzgjatjen
              </h3>
              <div className="flex space-x-2">
                <button onClick={() => setDuration(5)} className={`w-full py-3 rounded-lg font-semibold transition ${duration === 5 ? 'bg-[#EA8FB6] text-white' : 'bg-gray-200 hover:bg-gray-300'}`}>5 sek</button>
                <button onClick={() => setDuration(10)} className={`w-full py-3 rounded-lg font-semibold transition ${duration === 10 ? 'bg-[#EA8FB6] text-white' : 'bg-gray-200 hover:bg-gray-300'}`}>10 sek</button>
              </div>
            </div>
            
            <div className="mt-auto pt-6">
              <button
                onClick={handleGenerate}
                disabled={isLoading}
                className="w-full bg-[#EA8FB6] text-white font-bold py-4 px-6 rounded-lg hover:bg-opacity-90 transition-transform transform hover:scale-105 disabled:bg-pink-300 disabled:cursor-not-allowed disabled:scale-100 flex items-center justify-center text-lg"
              >
                {isLoading && <Spinner />}
                {isLoading ? 'Po gjenerohet video...' : 'Gjenero Video'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Display Card */}
      <div className="w-full bg-white/60 rounded-2xl shadow-sm p-6 flex flex-col items-center justify-center min-h-[60vh]">
        {!isLoading && !generatedVideoUrl && !error && (
          <div className="text-center text-gray-500">
            <svg xmlns="http://www.w3.org/2000/svg" className="mx-auto h-16 w-16 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
            <h3 className="mt-4 text-lg font-medium text-gray-900">Videoja jote do të shfaqet këtu</h3>
            <p className="mt-2 text-md text-gray-500">Kthe imazhet statike në video dinamike!</p>
          </div>
        )}
        {isLoading && (
          <div className="flex flex-col items-center text-center">
            <Spinner large={true} />
            <p className="mt-6 text-gray-600 text-lg font-semibold">Po gjenerohet videoja, ju lutem prisni...</p>
            <p className="mt-2 text-gray-500">{loadingMessage}</p>
          </div>
        )}
        {error && <p className="text-red-500 text-center text-lg">{error}</p>}
        {generatedVideoUrl && (
          <div className="w-full flex flex-col items-center gap-4">
            <video
              src={generatedVideoUrl}
              controls
              autoPlay
              loop
              className="max-w-full max-h-[55vh] rounded-lg animate-unblur"
            />
             <a
                href={generatedVideoUrl}
                download="joy-video.mp4"
                className="bg-[#EA8FB6] text-white font-semibold py-2 px-5 rounded-lg hover:bg-opacity-90 transition"
              >
                Shkarko Videon
              </a>
          </div>
        )}
      </div>
    </div>
  );
};

export default VideoGenerator;