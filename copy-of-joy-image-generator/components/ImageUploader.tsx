
import React, { useState, useCallback, useMemo } from 'react';

interface ImageUploaderProps {
  onFilesChange: (files: File[]) => void;
  singleFile?: boolean;
}

const ImageUploader: React.FC<ImageUploaderProps> = ({ onFilesChange, singleFile = false }) => {
  const [files, setFiles] = useState<File[]>([]);

  const handleFileChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      if (event.target.files) {
        const newFiles = Array.from(event.target.files);
        let updatedFiles;
        if (singleFile) {
            updatedFiles = newFiles.length > 0 ? [newFiles[0]] : [];
        } else {
            updatedFiles = [...files, ...newFiles].slice(0, 10); // Limit to 10 files
        }
        setFiles(updatedFiles);
        onFilesChange(updatedFiles);
      }
    },
    [files, onFilesChange, singleFile]
  );

  const removeFile = useCallback(
    (indexToRemove: number) => {
      const updatedFiles = files.filter((_, index) => index !== indexToRemove);
      setFiles(updatedFiles);
      onFilesChange(updatedFiles);
    },
    [files, onFilesChange]
  );

  const previews = useMemo(() => {
    return files.map((file, index) => ({
      src: URL.createObjectURL(file),
      name: file.name,
      index,
    }));
  }, [files]);

  return (
    <div className="flex flex-col h-full">
      <label
        htmlFor="file-upload"
        className="relative cursor-pointer bg-[#F1F0EB]/50 rounded-lg p-6 flex flex-col items-center justify-center border-2 border-dashed border-gray-300 hover:border-[#EA8FB6] transition"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
        </svg>
        <span className="mt-3 block text-md text-gray-600">Kliko për të ngarkuar</span>
        <input id="file-upload" name="file-upload" type="file" multiple={!singleFile} accept="image/*" className="sr-only" onChange={handleFileChange} />
      </label>

      {previews.length > 0 && (
        <div className="mt-4 flex-grow min-h-0">
          <p className="text-sm font-medium text-gray-700 mb-2">{singleFile ? 'Imazhi i ngarkuar:' : 'Imazhet e ngarkuara:'}</p>
          <div className="pr-2 -mr-2 h-full max-h-40 overflow-y-auto grid grid-cols-3 sm:grid-cols-4 gap-3">
            {previews.map(preview => (
              <div key={preview.index} className="relative group aspect-square">
                <img src={preview.src} alt={preview.name} className="w-full h-full object-cover rounded-md" />
                <button
                  onClick={() => removeFile(preview.index)}
                  className="absolute top-0 right-0 m-1 bg-black/60 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity focus:opacity-100"
                  aria-label={`Remove ${preview.name}`}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ImageUploader;