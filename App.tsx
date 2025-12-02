import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Send, Menu, Loader2, ArrowRight, Image as ImageIcon, X, Briefcase, GraduationCap, Users, Award } from 'lucide-react';
import { GenerateContentResponse } from "@google/genai";
import MessageBubble from './components/MessageBubble';
import Sidebar from './components/Sidebar';
import { sendMessageStream, initializeChat, generateImage } from './services/geminiService';
import { Message, SuggestedPrompt } from './types';
import { SUGGESTED_PROMPTS, PROFILE_IMAGE } from './constants';

const App: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isBlogOpen, setIsBlogOpen] = useState(false);
  
  // Image Generation State
  const [isImageMode, setIsImageMode] = useState(false);
  const [imageSize, setImageSize] = useState<'1K' | '2K' | '4K'>('1K');

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Initialize chat on mount
  useEffect(() => {
    try {
      initializeChat();
    } catch (e) {
      console.error("Failed to initialize chat", e);
    }
  }, []);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = useCallback(async (text: string) => {
    if (!text.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      text: text.trim(),
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);

    // Reset height of textarea
    if (textareaRef.current) {
        textareaRef.current.style.height = 'auto';
    }

    try {
      if (isImageMode) {
        // Handle Image Generation
        const botMessageId = (Date.now() + 1).toString();
        // Placeholder message while generating
        const loadingMessage: Message = {
          id: botMessageId,
          role: 'model',
          text: '🎨 Generating image...',
          timestamp: new Date(),
          isStreaming: true,
        };
        setMessages((prev) => [...prev, loadingMessage]);

        const imageUrl = await generateImage(text, imageSize);

        setMessages((prev) => 
          prev.map((msg) => 
            msg.id === botMessageId 
              ? { 
                  ...msg, 
                  imageUrl: imageUrl || undefined,
                  isStreaming: false,
                  text: imageUrl ? text : "Failed to generate image."
                } 
              : msg
          )
        );
        
        // Switch back to chat mode after generation? Optional, but keeping it sticky might be better.
        // setIsImageMode(false); 

      } else {
        // Handle Chat
        const responseStream = await sendMessageStream(text);
        
        const botMessageId = (Date.now() + 1).toString();
        const botMessage: Message = {
          id: botMessageId,
          role: 'model',
          text: '',
          timestamp: new Date(),
          isStreaming: true,
        };

        setMessages((prev) => [...prev, botMessage]);

        let fullText = '';
        
        for await (const chunk of responseStream) {
          const c = chunk as GenerateContentResponse;
          const newText = c.text || '';
          fullText += newText;
          
          setMessages((prev) => 
            prev.map((msg) => 
              msg.id === botMessageId 
                ? { ...msg, text: fullText } 
                : msg
            )
          );
        }
        
        setMessages((prev) => 
          prev.map((msg) => 
            msg.id === botMessageId 
              ? { ...msg, isStreaming: false } 
              : msg
          )
        );
      }

    } catch (error) {
      console.error("Error processing message", error);
      const errorMessage: Message = {
        id: (Date.now() + 2).toString(),
        role: 'model',
        text: "Maaf, terjadi kesalahan teknis. Silakan coba lagi.",
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  }, [isLoading, isImageMode, imageSize]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend(inputValue);
    }
  };

  const adjustTextareaHeight = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInputValue(e.target.value);
    e.target.style.height = 'auto';
    e.target.style.height = `${e.target.scrollHeight}px`;
  };

  const toggleImageMode = () => {
    setIsImageMode(!isImageMode);
  };

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      {/* Sidebar - Desktop (Left) */}
      <div className="hidden lg:flex h-full">
         <Sidebar onShowBlog={() => setIsBlogOpen(true)} />
      </div>

      {/* Mobile Sidebar Overlay (Slides from Right) */}
      {isSidebarOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 lg:hidden" onClick={() => setIsSidebarOpen(false)}>
           <div className="absolute right-0 top-0 h-full w-4/5 max-w-sm bg-slate-900 shadow-2xl transition-transform" onClick={(e) => e.stopPropagation()}>
             <Sidebar onShowBlog={() => { setIsBlogOpen(true); setIsSidebarOpen(false); }} />
             {/* Close button inside sidebar for convenience */}
             <button 
                onClick={() => setIsSidebarOpen(false)}
                className="absolute top-4 right-4 text-white p-2 bg-slate-800 rounded-full hover:bg-slate-700"
             >
               <X className="w-5 h-5" />
             </button>
           </div>
        </div>
      )}

      {/* Blog Modal */}
      {isBlogOpen && (
        <div className="fixed inset-0 z-[60] bg-black/80 flex items-center justify-center p-4" onClick={() => setIsBlogOpen(false)}>
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl relative animate-in fade-in zoom-in duration-300" onClick={e => e.stopPropagation()}>
             <button 
                onClick={() => setIsBlogOpen(false)} 
                className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 z-10 p-2 bg-white/80 rounded-full"
             >
               <X className="w-6 h-6" />
             </button>

             <div className="relative h-48 bg-gradient-to-r from-indigo-800 to-slate-900 overflow-hidden">
                <div className="absolute inset-0 bg-black/20"></div>
                <div className="absolute -bottom-16 left-8 p-1 bg-white rounded-full">
                   <img src={PROFILE_IMAGE} alt="Muhammad Basit" className="w-32 h-32 rounded-full object-cover border-4 border-white" />
                </div>
             </div>

             <div className="pt-20 px-8 pb-8">
               <h2 className="text-3xl font-bold text-slate-800">Muhammad Basit Hidayat, S.Pd., M.Sc.</h2>
               <p className="text-indigo-600 font-medium mt-1">Digital Marketing Specialist & Educator</p>
               
               <div className="mt-8 space-y-6">
                 
                 {/* Intro Card */}
                 <div className="bg-slate-50 p-6 rounded-xl border border-slate-100 flex gap-4">
                    <div className="mt-1 bg-indigo-100 p-2 rounded-lg h-fit">
                      <GraduationCap className="w-6 h-6 text-indigo-600" />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-800 mb-2">Latar Belakang</h3>
                      <p className="text-slate-600 text-sm leading-relaxed">
                        Profesional muda dengan latar belakang pendidikan pesantren dan kampus berbasis keislaman. 
                        Lulusan <strong>S1 Tarbiyah</strong>, yang kini mendedikasikan karirnya untuk mengintegrasikan 
                        nilai-nilai edukasi dengan teknologi modern.
                      </p>
                    </div>
                 </div>

                 {/* Expertise Card */}
                 <div className="bg-slate-50 p-6 rounded-xl border border-slate-100 flex gap-4">
                    <div className="mt-1 bg-purple-100 p-2 rounded-lg h-fit">
                      <Briefcase className="w-6 h-6 text-purple-600" />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-800 mb-2">Pengalaman Profesional</h3>
                      <p className="text-slate-600 text-sm leading-relaxed">
                        Aktif di dunia <strong>Digital Marketing, Edukasi, dan Advertising</strong>. 
                        Berpengalaman bekerja sama dengan berbagai perusahaan nasional dan yayasan pendidikan 
                        dalam pengembangan konten strategis, promosi digital terukur, dan manajemen program pelatihan.
                      </p>
                    </div>
                 </div>

                 {/* Work Ethic Card */}
                 <div className="bg-slate-50 p-6 rounded-xl border border-slate-100 flex gap-4">
                    <div className="mt-1 bg-green-100 p-2 rounded-lg h-fit">
                      <Users className="w-6 h-6 text-green-600" />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-800 mb-2">Etos Kerja</h3>
                      <p className="text-slate-600 text-sm leading-relaxed">
                        Terbiasa bekerja dalam tim yang dinamis dan selalu <strong>berorientasi pada hasil</strong>. 
                        Memiliki passion kuat dalam <em>Teaching Management Program</em> untuk mencetak talenta digital baru.
                      </p>
                    </div>
                 </div>

               </div>

               <div className="mt-8 pt-6 border-t border-slate-100 flex justify-end">
                  <button 
                    onClick={() => setIsBlogOpen(false)}
                    className="px-6 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors text-sm font-medium"
                  >
                    Tutup Profil
                  </button>
               </div>
             </div>
          </div>
        </div>
      )}

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col h-full relative">
        {/* Header */}
        <header className="bg-white border-b border-slate-200 px-4 py-3 flex items-center justify-between shadow-sm z-10">
          <div className="flex items-center gap-3 w-full justify-between lg:justify-start">
            
            {/* Title / Status */}
            <div className="flex flex-col">
              <h1 className="font-bold text-slate-800 flex items-center gap-2">
                Asisten Muhammad Basit
                <span className="bg-indigo-100 text-indigo-700 text-[10px] px-2 py-0.5 rounded-full font-bold uppercase">Beta</span>
              </h1>
              <p className="text-xs text-slate-500 flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                Online - Siap membantu
              </p>
            </div>

            {/* Menu Button - Right Corner on Mobile */}
            <button 
              className="lg:hidden p-2 text-slate-600 hover:bg-slate-100 rounded-md"
              onClick={() => setIsSidebarOpen(true)}
              aria-label="Open Menu"
            >
              <Menu className="w-6 h-6" />
            </button>
          </div>
        </header>

        {/* Chat History */}
        <div className="flex-1 overflow-y-auto p-4 md:p-6 scroll-smooth">
          <div className="max-w-3xl mx-auto">
            {messages.length === 0 ? (
              <div className="flex flex-col items-center justify-center min-h-[50vh] text-center space-y-8">
                
                {/* Profile Image */}
                <div className="relative group cursor-pointer" onClick={() => setIsBlogOpen(true)}>
                  <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-full blur opacity-25 group-hover:opacity-50 transition duration-1000"></div>
                  <img 
                    src={PROFILE_IMAGE} 
                    alt="Muhammad Basit"
                    className="relative w-32 h-32 rounded-full object-cover border-4 border-white shadow-lg mx-auto"
                  />
                  <div className="absolute bottom-0 right-0 bg-indigo-600 text-white p-1.5 rounded-full border-2 border-white shadow-sm transform translate-y-1">
                     <Award className="w-4 h-4" />
                  </div>
                </div>

                <div>
                  <h2 className="text-2xl font-bold text-slate-800 mb-2">
                    Halo! Saya Asisten Digital Basit.
                  </h2>
                  <p className="text-slate-500 max-w-md mx-auto">
                    Siap membantu strategi Meta Ads, Funneling, dan Copywriting bisnis Anda agar lebih profit.
                  </p>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 w-full max-w-2xl text-left">
                  {SUGGESTED_PROMPTS.map((prompt: SuggestedPrompt, index) => (
                    <button
                      key={index}
                      onClick={() => handleSend(prompt.prompt)}
                      className="p-4 bg-white border border-slate-200 hover:border-indigo-300 hover:shadow-md rounded-xl transition-all group"
                    >
                      <h3 className="font-semibold text-slate-800 text-sm mb-1 group-hover:text-indigo-600 flex items-center justify-between">
                        {prompt.title}
                        <ArrowRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                      </h3>
                      <p className="text-xs text-slate-500 line-clamp-2">{prompt.prompt}</p>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((msg) => (
                <MessageBubble key={msg.id} message={msg} />
              ))
            )}
            {/* Invisible div to scroll to */}
            <div ref={messagesEndRef} className="h-4" />
          </div>
        </div>

        {/* Input Area */}
        <div className="bg-white border-t border-slate-200 p-4 relative">
          
          {/* Image Generation Config Overlay */}
          {isImageMode && (
             <div className="max-w-3xl mx-auto mb-2 flex items-center gap-3">
                <span className="text-xs font-bold text-indigo-600 uppercase tracking-wide bg-indigo-50 px-2 py-1 rounded">Image Mode</span>
                <div className="flex gap-2">
                  {(['1K', '2K', '4K'] as const).map(size => (
                    <button
                      key={size}
                      onClick={() => setImageSize(size)}
                      className={`text-xs px-3 py-1 rounded-full border transition-colors ${
                        imageSize === size 
                          ? 'bg-indigo-600 text-white border-indigo-600' 
                          : 'bg-white text-slate-600 border-slate-300 hover:border-indigo-400'
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
             </div>
          )}

          <div className={`max-w-3xl mx-auto relative flex gap-2 items-end p-1 rounded-2xl border ${isImageMode ? 'border-indigo-300 ring-2 ring-indigo-100' : 'border-slate-300'}`}>
            
            <button
              onClick={toggleImageMode}
              className={`p-2.5 mb-1 rounded-xl transition-colors flex-shrink-0 ${
                isImageMode ? 'bg-indigo-100 text-indigo-700' : 'text-slate-400 hover:bg-slate-100'
              }`}
              title={isImageMode ? "Switch to Chat" : "Switch to Image Generation"}
            >
              {isImageMode ? <ImageIcon className="w-5 h-5 fill-current" /> : <ImageIcon className="w-5 h-5" />}
            </button>

            <textarea
              ref={textareaRef}
              rows={1}
              value={inputValue}
              onChange={adjustTextareaHeight}
              onKeyDown={handleKeyDown}
              placeholder={isImageMode ? "Describe the image you want to generate..." : "Tanya strategi digital marketing..."}
              className="w-full bg-transparent border-none focus:ring-0 focus:outline-none resize-none max-h-32 text-sm md:text-base py-3"
              style={{ minHeight: '48px' }}
              disabled={isLoading}
            />
            
            <button
              onClick={() => handleSend(inputValue)}
              disabled={!inputValue.trim() || isLoading}
              className={`p-2.5 mb-1 rounded-xl transition-all flex-shrink-0
                ${!inputValue.trim() || isLoading 
                  ? 'bg-slate-200 text-slate-400 cursor-not-allowed' 
                  : isImageMode 
                    ? 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-md'
                    : 'bg-slate-900 text-white hover:bg-slate-800 shadow-md'
                }`}
            >
              {isLoading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <Send className="w-5 h-5" />
              )}
            </button>
          </div>
          <div className="text-center mt-2">
             <p className="text-[10px] text-slate-400">
               {isImageMode ? "Image generation may take a few moments." : "AI dapat membuat kesalahan. Selalu verifikasi informasi penting."}
             </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default App;