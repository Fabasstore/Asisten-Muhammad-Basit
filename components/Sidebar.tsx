import React from 'react';
import { ExternalLink, GraduationCap, Target, Users, MessageCircle, BookOpen } from 'lucide-react';

interface SidebarProps {
  onShowBlog: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ onShowBlog }) => {
  return (
    <div className="flex flex-col w-full lg:w-80 bg-slate-900 text-white h-full lg:border-r border-slate-800 p-6 overflow-y-auto">
      <div className="flex items-center gap-3 mb-8">
        <div className="w-12 h-12 bg-indigo-500 rounded-full flex items-center justify-center font-bold text-xl flex-shrink-0">
          MB
        </div>
        <div>
          <h2 className="font-bold text-lg leading-tight">M. Basit Hidayat</h2>
          <p className="text-xs text-indigo-300">Digital Marketing Expert</p>
        </div>
      </div>

      <div className="space-y-8">
        <div>
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4">Expertise</h3>
          <ul className="space-y-3">
            <li className="flex items-center gap-3 text-sm text-slate-300 hover:text-white transition-colors">
              <Target className="w-4 h-4 text-indigo-400" />
              <span>Meta Ads Strategy</span>
            </li>
            <li className="flex items-center gap-3 text-sm text-slate-300 hover:text-white transition-colors">
              <Users className="w-4 h-4 text-indigo-400" />
              <span>Funnel Marketing</span>
            </li>
            <li className="flex items-center gap-3 text-sm text-slate-300 hover:text-white transition-colors">
              <GraduationCap className="w-4 h-4 text-indigo-400" />
              <span>Digital Education</span>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4">Official Links & Contact</h3>
          <div className="p-4 bg-slate-800 rounded-lg border border-slate-700 flex flex-col gap-3">
            <p className="text-sm text-slate-300 mb-1">
              Connect & Learn:
            </p>
            
            <button
              onClick={onShowBlog}
              className="w-full bg-slate-700 hover:bg-slate-600 text-white text-sm font-medium py-2 px-4 rounded-md transition-all flex items-center justify-center gap-2"
            >
              <BookOpen className="w-4 h-4 text-blue-300" />
              <span>Blog Pribadi / Profil</span>
            </button>

            <a 
              href="https://wa.me/6289773179222" 
              target="_blank" 
              rel="noopener noreferrer"
              className="w-full bg-green-600 hover:bg-green-700 text-white text-sm font-medium py-2 px-4 rounded-md transition-all flex items-center justify-center gap-2"
            >
              <MessageCircle className="w-4 h-4" />
              <span>WhatsApp Contact</span>
            </a>

            <a 
              href="https://s.id/Portofolio-Digitalmarketing" 
              target="_blank" 
              rel="noopener noreferrer"
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium py-2 px-4 rounded-md transition-all flex items-center justify-center gap-2"
            >
              <span>Lihat Portofolio</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>
      </div>
      
      <div className="mt-auto pt-6 border-t border-slate-800">
         <p className="text-xs text-slate-500">
           &copy; 2025 Muhammad Basit Hidayat Team. Powered by Gemini.
         </p>
      </div>
    </div>
  );
};

export default Sidebar;