
import React, { useState } from 'react';
import Header from './components/Header';
import ImageGenerator from './components/ImageGenerator';
import InpaintEditor from './components/InpaintEditor';
import VideoGenerator from './components/VideoGenerator';

export type ActiveTab = 'generate' | 'inpaint' | 'video';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<ActiveTab>('generate');

  return (
    <div className="bg-[#F1F0EB] min-h-screen font-sans text-gray-800">
      <Header activeTab={activeTab} onTabChange={setActiveTab} />
      <main className="max-w-5xl mx-auto p-4 sm:p-6 lg:p-8">
        {activeTab === 'generate' && <ImageGenerator />}
        {activeTab === 'inpaint' && <InpaintEditor />}
        {activeTab === 'video' && <VideoGenerator />}
      </main>
    </div>
  );
};

export default App;