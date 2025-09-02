
import React from 'react';
import { ActiveTab } from '../App';

interface HeaderProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
}

const Header: React.FC<HeaderProps> = ({ activeTab, onTabChange }) => {
  const getTabClass = (tab: ActiveTab) => {
    return activeTab === tab
      ? 'bg-[#EA8FB6] text-white'
      : 'bg-white/60 text-gray-700 hover:bg-gray-200';
  };

  return (
    <header className="pt-6 px-4 sm:px-6 lg:px-8">
      <div className="container mx-auto flex flex-col items-center gap-6">
        <img src="https://i.postimg.cc/bJ2p0y0K/JOY-zi-low.png" alt="Joy Logo" className="max-w-xs w-full h-auto" />
        <div className="flex space-x-2 bg-white/50 p-1 rounded-full">
          <button
            onClick={() => onTabChange('generate')}
            className={`px-6 py-2 text-sm font-semibold rounded-full transition-colors ${getTabClass('generate')}`}
          >
            Gjenero Imazh
          </button>
          <button
            onClick={() => onTabChange('inpaint')}
            className={`px-6 py-2 text-sm font-semibold rounded-full transition-colors ${getTabClass('inpaint')}`}
          >
            Ndrysho Foton
          </button>
          <button
            onClick={() => onTabChange('video')}
            className={`px-6 py-2 text-sm font-semibold rounded-full transition-colors ${getTabClass('video')}`}
          >
            Krijo Video
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;