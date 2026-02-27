'use client';

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Search, 
  Flame, 
  PlayCircle, 
  Plus, 
  Leaf, 
  BarChart, 
  User, 
  ArrowLeft, 
  MoreVertical, 
  Mic, 
  Sparkles, 
  Lightbulb, 
  X, 
  Volume2,
  History,
  CheckCircle,
  Star,
  Plane,
  ShoppingCart,
  Heart,
  Briefcase,
  Stethoscope,
  Headset,
  Utensils,
  Coffee,
  FileEdit,
  ArrowUp
} from 'lucide-react';
import { TOPICS, CHARACTERS, CATEGORIES, Topic, Character } from '@/lib/data';
import { getNextQuestion, getSuggestions, evaluateResponse, generateCustomTopic, ChatMessage, Feedback } from '@/lib/gemini';
import ReactMarkdown from 'react-markdown';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

// Utility for tailwind classes
function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

type View = 'garden' | 'chat' | 'characters' | 'create';

export default function FriendlyTalk() {
  const [view, setView] = useState<View>('garden');
  const [selectedTopic, setSelectedTopic] = useState<Topic | null>(null);
  const [selectedCharacter, setSelectedCharacter] = useState<Character | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [lastFeedback, setLastFeedback] = useState<Feedback | null>(null);
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [customDescription, setCustomDescription] = useState('');
  const [difficulty, setDifficulty] = useState<'Beginner' | 'Intermediate' | 'Advanced'>('Intermediate');

  // Chat Room Logic
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const startChat = async (topic: Topic | Character) => {
    setMessages([]);
    setIsTyping(true);
    
    let topicName = topic.name;
    let initialPrompt = 'prompt' in topic ? (topic as Character).prompt : `You are a friendly English tutor. The topic is ${topicName}. Start by greeting the user and asking an initial question to get them talking.`;

    const firstQuestion = await getNextQuestion(topicName, []);
    setMessages([{ role: 'model', text: firstQuestion }]);
    setIsTyping(false);
    
    const initialSuggestions = await getSuggestions(topicName, firstQuestion);
    setSuggestions(initialSuggestions);
    
    if ('prompt' in topic) {
      setSelectedCharacter(topic as Character);
      setSelectedTopic(null);
    } else {
      setSelectedTopic(topic as Topic);
      setSelectedCharacter(null);
    }
    setView('chat');
  };

  const handleSendMessage = async (text: string) => {
    if (!text.trim()) return;
    
    const userMsg: ChatMessage = { role: 'user', text };
    setMessages(prev => [...prev, userMsg]);
    setInputText('');
    setShowSuggestions(false);
    
    // Evaluate response
    setIsTyping(true);
    const topicName = selectedTopic?.name || selectedCharacter?.name || 'General';
    const lastQuestion = messages[messages.length - 1]?.text || '';
    
    const feedback = await evaluateResponse(topicName, lastQuestion, text);
    setLastFeedback(feedback);
    if (feedback.rating !== 'Excellent' || feedback.correction) {
      setShowFeedbackModal(true);
    }

    // Get next question
    const nextQuestion = await getNextQuestion(topicName, [...messages, userMsg]);
    setMessages(prev => [...prev, { role: 'model', text: nextQuestion }]);
    setIsTyping(false);

    // Get new suggestions
    const newSuggestions = await getSuggestions(topicName, nextQuestion);
    setSuggestions(newSuggestions);
  };

  const handleCreateCustom = async () => {
    if (!customDescription.trim()) return;
    setIsTyping(true);
    const custom = await generateCustomTopic(customDescription);
    const topic: Topic = {
      id: 'custom-' + Date.now(),
      name: custom.name,
      category: 'Custom',
      description: custom.description,
      icon: 'edit_note',
      difficulty: difficulty as any,
    };
    setIsTyping(false);
    startChat(topic);
  };

  return (
    <div className="relative mx-auto flex h-full min-h-screen w-full max-w-md flex-col overflow-hidden bg-[#FFF9F5] shadow-2xl">
      <AnimatePresence mode="wait">
        {view === 'garden' && (
          <TopicGarden 
            onSelectTopic={startChat} 
            onSelectCharacter={startChat}
            onCreateClick={() => setView('create')}
            onCharactersClick={() => setView('characters')}
          />
        )}
        {view === 'chat' && (
          <ChatRoom 
            topic={selectedTopic} 
            character={selectedCharacter}
            messages={messages}
            isTyping={isTyping}
            suggestions={suggestions}
            onBack={() => setView('garden')}
            onSendMessage={handleSendMessage}
            showSuggestions={showSuggestions}
            setShowSuggestions={setShowSuggestions}
            chatEndRef={chatEndRef}
          />
        )}
        {view === 'characters' && (
          <CharacterSelect 
            onBack={() => setView('garden')}
            onSelect={startChat}
          />
        )}
        {view === 'create' && (
          <CreateScenario 
            onBack={() => setView('garden')}
            onSubmit={handleCreateCustom}
            description={customDescription}
            setDescription={setCustomDescription}
            difficulty={difficulty}
            setDifficulty={setDifficulty}
            isGenerating={isTyping}
          />
        )}
      </AnimatePresence>

      {/* Feedback Modal */}
      <AnimatePresence>
        {showFeedbackModal && lastFeedback && (
          <FeedbackModal 
            feedback={lastFeedback} 
            userText={messages.filter(m => m.role === 'user').pop()?.text || ''}
            onClose={() => setShowFeedbackModal(false)}
            onRetry={(text: string) => {
              setShowFeedbackModal(false);
              handleSendMessage(text);
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

// --- Sub-components ---

function TopicGarden({ onSelectTopic, onSelectCharacter, onCreateClick, onCharactersClick }: any) {
  const dailyPick = TOPICS[0];

  return (
    <motion.div 
      initial={{ opacity: 0 }} 
      animate={{ opacity: 1 }} 
      exit={{ opacity: 0 }}
      className="flex flex-col h-full"
    >
      <header className="sticky top-0 z-50 flex items-center justify-between bg-[#FFF9F5]/95 px-6 pb-2 pt-12 backdrop-blur-sm">
        <div className="flex flex-col">
          <p className="font-body text-sm font-bold text-[#9D8D85]">Thursday, Feb 26</p>
          <h1 className="font-display text-2xl font-semibold text-[#4A403A]">Hi, Alex 👋</h1>
        </div>
        <div className="flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 shadow-sm ring-1 ring-black/5">
          <Flame className="w-5 h-5 text-[#FF8E72] fill-[#FF8E72]" />
          <span className="font-display text-base font-bold text-[#FF8E72]">12</span>
        </div>
      </header>

      <main className="flex-1 space-y-8 overflow-y-auto px-6 pb-32 pt-6 no-scrollbar">
        {/* Hero: Daily Pick */}
        <section 
          onClick={() => onSelectTopic(dailyPick)}
          className="group relative overflow-hidden rounded-3xl bg-white p-6 shadow-sm ring-1 ring-black/5 cursor-pointer active:scale-[0.98] transition-transform"
        >
          <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-[#E0F2F1] opacity-50 blur-2xl"></div>
          <div className="relative z-10 flex flex-col gap-4">
            <div className="flex items-start justify-between">
              <div>
                <span className="mb-1 block font-body text-xs font-bold uppercase tracking-wider text-[#FF8E72]">Daily Pick</span>
                <h2 className="font-display text-2xl font-semibold leading-tight text-[#4A403A]">{dailyPick.name}</h2>
                <p className="mt-1 font-body text-sm font-medium text-[#9D8D85]">{dailyPick.description}</p>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#E0F2F1] text-teal-600">
                <Coffee className="w-6 h-6 fill-current" />
              </div>
            </div>
            <button className="mt-2 flex w-full items-center justify-center gap-2 rounded-2xl bg-[#FF8E72] py-3 font-display text-base font-bold tracking-wide text-white shadow-lg shadow-[#FF8E72]/20">
              <PlayCircle className="w-5 h-5" />
              START PRACTICE
            </button>
          </div>
        </section>

        {/* Characters */}
        <section>
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-display text-lg font-semibold text-[#4A403A]">Chat with a Character</h3>
            <button onClick={onCharactersClick} className="font-body text-sm font-bold text-[#FF8E72]">View all</button>
          </div>
          <div className="-mx-6 flex space-x-4 overflow-x-auto px-6 pb-4 pt-2 no-scrollbar">
            {CHARACTERS.map(char => (
              <button 
                key={char.id}
                onClick={() => onSelectCharacter(char)}
                className="flex flex-shrink-0 flex-col items-center gap-2 active:scale-95 transition-transform"
              >
                <div className="relative flex h-20 w-20 items-center justify-center overflow-hidden rounded-full bg-white ring-4 ring-white shadow-sm">
                  <img src={char.avatar} alt={char.name} className="w-full h-full object-cover" />
                  <div className="absolute bottom-1 right-1 h-3 w-3 rounded-full bg-green-400 ring-2 ring-white"></div>
                </div>
                <span className="font-display text-sm font-medium text-[#4A403A]">{char.name.split(' ')[0]}</span>
              </button>
            ))}
          </div>
        </section>

        {/* Topic Garden */}
        <section>
          <h3 className="mb-4 font-display text-lg font-semibold text-[#4A403A]">What&apos;s on your mind?</h3>
          <div className="grid grid-cols-2 gap-4">
            {TOPICS.slice(1).map((topic, i) => (
              <button 
                key={topic.id}
                onClick={() => onSelectTopic(topic)}
                className={cn(
                  "flex flex-col justify-between rounded-3xl bg-white p-4 shadow-sm ring-1 ring-black/5 text-left active:scale-[0.97] transition-transform",
                  i === 0 ? "col-span-2 flex-row items-center h-auto" : "h-36"
                )}
              >
                <div className={cn(
                  "flex h-10 w-10 items-center justify-center rounded-full mb-2",
                  topic.category === 'Travel' ? "bg-blue-50 text-blue-500" :
                  topic.category === 'Daily Life' ? "bg-yellow-50 text-yellow-600" :
                  topic.category === 'Social' ? "bg-rose-50 text-rose-500" :
                  "bg-slate-50 text-slate-500"
                )}>
                  {getIcon(topic.icon)}
                </div>
                <div>
                  <h4 className="font-display text-base font-semibold text-[#4A403A]">{topic.name}</h4>
                  <p className="text-xs font-medium text-[#9D8D85]">{topic.description}</p>
                </div>
              </button>
            ))}
          </div>
        </section>
      </main>

      {/* FAB */}
      <button 
        onClick={onCreateClick}
        className="absolute bottom-24 right-6 z-40 flex h-16 w-16 items-center justify-center rounded-full bg-[#FF8E72] text-white shadow-xl active:scale-90 transition-transform"
      >
        <Plus className="w-8 h-8" />
      </button>

      {/* Nav */}
      <div className="absolute bottom-0 w-full bg-[#FFF9F5] px-6 pb-6 pt-2">
        <div className="flex items-center justify-around rounded-3xl bg-white px-2 py-3 shadow-sm ring-1 ring-black/5">
          <NavItem icon={<Leaf />} label="Garden" active />
          <NavItem icon={<BarChart />} label="Progress" />
          <NavItem icon={<User />} label="Profile" />
        </div>
      </div>
    </motion.div>
  );
}

function NavItem({ icon, label, active }: any) {
  return (
    <button className="flex flex-1 flex-col items-center justify-center gap-1">
      <div className={cn(
        "flex h-8 w-12 items-center justify-center rounded-full transition-colors",
        active ? "bg-[#FF8E72]/10 text-[#FF8E72]" : "text-[#9D8D85]"
      )}>
        {React.cloneElement(icon, { className: "w-5 h-5" })}
      </div>
      <p className={cn("font-body text-[10px] font-bold tracking-wide", active ? "text-[#FF8E72]" : "text-[#9D8D85]")}>{label}</p>
    </button>
  );
}

function ChatRoom({ topic, character, messages, isTyping, suggestions, onBack, onSendMessage, showSuggestions, setShowSuggestions, chatEndRef }: any) {
  const [inputValue, setInputValue] = useState('');

  return (
    <motion.div 
      initial={{ x: '100%' }} 
      animate={{ x: 0 }} 
      exit={{ x: '100%' }}
      transition={{ type: 'spring', damping: 25, stiffness: 200 }}
      className="flex flex-col h-full bg-[#FFF9F5]"
    >
      <header className="flex items-center justify-between px-6 py-5 bg-[#FFF9F5]/95 backdrop-blur-sm sticky top-0 z-20">
        <div className="flex items-center gap-3">
          <button onClick={onBack} className="flex items-center justify-center w-10 h-10 rounded-full bg-white shadow-sm text-[#4A403A]">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex flex-col">
            <h1 className="font-display text-xl font-semibold text-[#4A403A] leading-tight">
              {topic?.name || character?.name}
            </h1>
            <span className="text-[10px] font-bold text-[#FF8E72] uppercase tracking-widest">In Progress</span>
          </div>
        </div>
        <button className="flex items-center justify-center w-10 h-10 rounded-full text-[#9D8D85]">
          <MoreVertical className="w-5 h-5" />
        </button>
      </header>

      <main className="flex-1 overflow-y-auto px-4 pt-2 pb-40 flex flex-col gap-6 no-scrollbar">
        <div className="text-center">
          <span className="px-3 py-1 bg-white/60 rounded-full text-[10px] font-bold text-[#9D8D85] uppercase tracking-wider">Today</span>
        </div>

        {messages.map((msg: any, i: number) => (
          <div key={i} className={cn("flex items-end gap-3", msg.role === 'user' ? "self-end flex-row-reverse" : "")}>
            {msg.role === 'model' && (
              <div className="w-10 h-10 rounded-full bg-white shadow-sm overflow-hidden shrink-0 border-2 border-white">
                <img src={character?.avatar || "https://picsum.photos/seed/tutor/100"} alt="Tutor" className="w-full h-full object-cover" />
              </div>
            )}
            <div className={cn(
              "p-4 max-w-[80%] shadow-sm leading-relaxed text-sm",
              msg.role === 'model' 
                ? "bg-[#E0F2F1] rounded-2xl rounded-bl-sm text-[#4A403A]" 
                : "bg-white border-2 border-[#FF8E72]/10 rounded-2xl rounded-br-sm text-[#4A403A]"
            )}>
              <ReactMarkdown>{msg.text}</ReactMarkdown>
            </div>
          </div>
        ))}

        {isTyping && (
          <div className="flex items-end gap-3">
            <div className="w-10 h-10 rounded-full bg-white shadow-sm overflow-hidden shrink-0 border-2 border-white">
              <img src={character?.avatar || "https://picsum.photos/seed/tutor/100"} alt="Tutor" className="w-full h-full object-cover" />
            </div>
            <div className="bg-[#E0F2F1] p-4 rounded-2xl rounded-bl-sm shadow-sm flex gap-1">
              <span className="w-1.5 h-1.5 bg-teal-400 rounded-full animate-bounce" style={{ animationDelay: '0s' }}></span>
              <span className="w-1.5 h-1.5 bg-teal-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></span>
              <span className="w-1.5 h-1.5 bg-teal-400 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></span>
            </div>
          </div>
        )}
        <div ref={chatEndRef} />
      </main>

      <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-[#FFF9F5] via-[#FFF9F5] to-transparent pt-12 z-20">
        <div className="flex justify-center mb-4">
          <button 
            onClick={() => setShowSuggestions(true)}
            className="flex items-center gap-2 bg-white px-4 py-2 rounded-full shadow-sm text-sm font-semibold text-[#FF8E72] active:scale-95 transition-transform"
          >
            <Lightbulb className="w-4 h-4" />
            Need a hint?
          </button>
        </div>
        <div className="flex items-end gap-2">
          <div className="flex-1 bg-white rounded-3xl shadow-sm ring-1 ring-black/5 flex items-center p-1.5 pl-4 gap-2">
            <button onClick={() => setShowSuggestions(true)} className="p-2 text-[#FF8E72] hover:bg-[#FF8E72]/10 rounded-full transition-colors">
              <Sparkles className="w-5 h-5" />
            </button>
            <input 
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && (onSendMessage(inputValue), setInputValue(''))}
              className="flex-1 bg-transparent border-none outline-none text-[#4A403A] placeholder-[#9D8D85] font-medium h-10 focus:ring-0 p-0" 
              placeholder="Type or record..." 
              type="text"
            />
          </div>
          <button 
            onClick={() => { if(inputValue) { onSendMessage(inputValue); setInputValue(''); } }}
            className="w-14 h-14 bg-[#FF8E72] text-white rounded-full shadow-lg shadow-[#FF8E72]/30 flex items-center justify-center active:scale-90 transition-transform"
          >
            <Mic className="w-6 h-6" />
          </button>
        </div>
      </div>

      {/* Suggestions Drawer */}
      <AnimatePresence>
        {showSuggestions && (
          <>
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }}
              onClick={() => setShowSuggestions(false)}
              className="absolute inset-0 bg-[#4A403A]/20 backdrop-blur-[2px] z-30"
            />
            <motion.div 
              initial={{ y: '100%' }} 
              animate={{ y: 0 }} 
              exit={{ y: '100%' }}
              className="absolute bottom-0 left-0 right-0 bg-white rounded-t-[2.5rem] shadow-2xl z-40 pb-8"
            >
              <div className="w-full flex justify-center pt-3 pb-1">
                <div className="w-12 h-1.5 bg-gray-200 rounded-full"></div>
              </div>
              <div className="px-6 py-4 flex justify-between items-center border-b border-gray-50">
                <div className="flex items-center gap-2 text-[#FF8E72]">
                  <Sparkles className="w-5 h-5" />
                  <h3 className="font-display text-lg font-bold text-[#4A403A]">Stuck? Try saying...</h3>
                </div>
                <button onClick={() => setShowSuggestions(false)} className="text-[#9D8D85]">
                  <X className="w-6 h-6" />
                </button>
              </div>
              <div className="p-6 space-y-3">
                {suggestions.map((s: string, i: number) => (
                  <button 
                    key={i}
                    onClick={() => { onSendMessage(s); setShowSuggestions(false); }}
                    className="w-full text-left group bg-[#E0F2F1]/30 hover:bg-[#E0F2F1] border border-transparent p-4 rounded-2xl transition-all flex justify-between items-center"
                  >
                    <div>
                      <span className="block text-[10px] font-bold text-[#9D8D85] uppercase tracking-widest mb-1">
                        {i === 0 ? 'Casual' : i === 1 ? 'Detailed' : 'Polite'}
                      </span>
                      <p className="font-bold text-[#4A403A] text-base">&quot;{s}&quot;</p>
                    </div>
                    <ArrowUp className="w-5 h-5 text-[#FF8E72] opacity-0 group-hover:opacity-100 transition-opacity" />
                  </button>
                ))}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

function FeedbackModal({ feedback, userText, onClose, onRetry }: any) {
  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center">
      <motion.div 
        initial={{ opacity: 0 }} 
        animate={{ opacity: 1 }} 
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-[#4A403A]/40 backdrop-blur-sm"
      />
      <motion.div 
        initial={{ y: '100%' }} 
        animate={{ y: 0 }} 
        exit={{ y: '100%' }}
        className="relative bg-[#FFF9F5] w-full max-w-md rounded-t-[2.5rem] shadow-2xl flex flex-col max-h-[90vh] overflow-hidden"
      >
        <div className="w-full flex justify-center pt-4 pb-2">
          <div className="h-1.5 w-16 rounded-full bg-gray-200"></div>
        </div>
        <div className="px-8 pt-4 pb-2 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-yellow-100 p-2 rounded-full">
              <Sparkles className="w-6 h-6 text-yellow-600" />
            </div>
            <h2 className="font-display text-2xl font-bold text-[#4A403A]">Let&apos;s polish that ✨</h2>
          </div>
          <button onClick={onClose} className="text-[#9D8D85] p-2 hover:bg-black/5 rounded-full">
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="px-6 py-6 overflow-y-auto no-scrollbar">
          <div className="bg-white rounded-3xl shadow-sm p-1 mb-8 ring-1 ring-black/5 overflow-hidden">
            <div className="p-5 border-b border-stone-100 bg-red-50/30">
              <p className="text-[10px] font-bold text-[#9D8D85] uppercase tracking-widest mb-2 flex items-center gap-1">
                <History className="w-3 h-3" />
                You said
              </p>
              <p className="text-base text-[#4A403A] leading-relaxed font-medium">
                {userText}
              </p>
            </div>
            {feedback.correction && (
              <div className="p-5 bg-[#E0F2F1]/30 relative">
                <p className="text-[10px] font-bold text-teal-700/70 uppercase tracking-widest mb-2 flex items-center gap-1">
                  <CheckCircle className="w-3 h-3" />
                  Better way
                </p>
                <div className="text-lg text-[#4A403A] leading-relaxed font-bold">
                  <ReactMarkdown>{feedback.correction}</ReactMarkdown>
                </div>
              </div>
            )}
          </div>

          <div className="mb-8 px-2 flex items-start gap-4">
            <div className="bg-[#E0F2F1] p-3 rounded-2xl rounded-tl-sm shadow-sm shrink-0">
              <img src="https://picsum.photos/seed/tutor/100" alt="AI" className="w-8 h-8 rounded-full" />
            </div>
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <span className={cn(
                  "px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-widest",
                  feedback.rating === 'Excellent' ? "bg-green-100 text-green-700" :
                  feedback.rating === 'Good' ? "bg-blue-100 text-blue-700" :
                  "bg-yellow-100 text-yellow-700"
                )}>
                  {feedback.rating}
                </span>
              </div>
              <div className="text-[#4A403A] text-base leading-relaxed">
                <ReactMarkdown>{feedback.explanation}</ReactMarkdown>
              </div>
            </div>
          </div>
        </div>

        <div className="p-6 bg-white border-t border-stone-100 pb-8 rounded-t-3xl shadow-sm">
          <div className="flex gap-4">
            <button className="shrink-0 w-14 h-14 flex items-center justify-center rounded-2xl border-2 border-gray-100 text-[#9D8D85] active:scale-95 transition-transform">
              <Volume2 className="w-6 h-6" />
            </button>
            <button 
              onClick={() => onRetry(feedback.correction || userText)}
              className="flex-1 h-14 bg-[#FF8E72] text-white font-display font-bold text-lg rounded-2xl shadow-lg shadow-[#FF8E72]/20 flex items-center justify-center gap-2 active:scale-[0.98] transition-transform"
            >
              <span>Try saying it again</span>
              <Mic className="w-5 h-5" />
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

function CharacterSelect({ onBack, onSelect }: any) {
  return (
    <motion.div 
      initial={{ x: '100%' }} 
      animate={{ x: 0 }} 
      exit={{ x: '100%' }}
      className="flex flex-col h-full bg-[#FFF9F5]"
    >
      <header className="flex items-center p-6">
        <button onClick={onBack} className="w-12 h-12 flex items-center justify-center bg-white rounded-full shadow-sm text-[#4A403A]">
          <ArrowLeft className="w-5 h-5" />
        </button>
      </header>
      <main className="flex-1 flex flex-col w-full overflow-hidden pb-24">
        <div className="px-6 mb-4 text-center">
          <h1 className="font-display text-3xl font-semibold text-[#4A403A] leading-tight">Who do you want to meet?</h1>
          <p className="font-body text-[#9D8D85] mt-2 text-lg">Swipe to choose a partner</p>
        </div>
        <div className="flex-1 flex items-center overflow-x-auto snap-x snap-mandatory no-scrollbar px-8 py-4 gap-6 w-full">
          <div className="shrink-0 w-2"></div>
          {CHARACTERS.map(char => (
            <div 
              key={char.id}
              onClick={() => onSelect(char)}
              className="snap-center shrink-0 w-[80%] max-w-[320px] h-[480px] bg-white rounded-[2.5rem] shadow-xl flex flex-col relative border-4 border-transparent hover:border-[#FF8E72] transition-all duration-300 overflow-hidden group cursor-pointer"
            >
              <div className="absolute top-4 right-4 bg-[#E0F2F1] text-teal-700 font-bold text-[10px] px-3 py-1 rounded-full shadow-sm z-20 uppercase tracking-widest">
                {char.difficulty}
              </div>
              <div className="h-[55%] w-full bg-stone-50 relative flex items-center justify-center p-4">
                <img src={char.avatar} alt={char.name} className="w-full h-full object-cover rounded-2xl shadow-md" />
              </div>
              <div className="flex-1 p-6 flex flex-col text-center">
                <h2 className="font-display text-2xl font-bold text-[#4A403A] mb-2">{char.name}</h2>
                <p className="font-body text-[#4A403A]/80 text-sm leading-relaxed mb-4">
                  {char.description}
                </p>
                <div className="mt-auto flex justify-center gap-2">
                  <div className="h-1.5 w-1.5 rounded-full bg-[#FF8E72]"></div>
                  <div className="h-1.5 w-1.5 rounded-full bg-gray-200"></div>
                  <div className="h-1.5 w-1.5 rounded-full bg-gray-200"></div>
                </div>
              </div>
            </div>
          ))}
          <div className="shrink-0 w-2"></div>
        </div>
      </main>
      <div className="fixed bottom-0 left-0 w-full p-6 bg-gradient-to-t from-[#FFF9F5] via-[#FFF9F5] to-transparent">
        <div className="max-w-md mx-auto">
          <button className="w-full bg-[#FF8E72] text-white font-display font-bold text-lg py-4 rounded-3xl shadow-lg shadow-[#FF8E72]/20 flex items-center justify-center gap-3 active:scale-95 transition-transform">
            <span>START CHAT</span>
            <Star className="w-5 h-5 fill-current" />
          </button>
        </div>
      </div>
    </motion.div>
  );
}

function CreateScenario({ onBack, onSubmit, description, setDescription, difficulty, setDifficulty, isGenerating }: any) {
  return (
    <motion.div 
      initial={{ y: '100%' }} 
      animate={{ y: 0 }} 
      exit={{ y: '100%' }}
      className="flex flex-col h-full bg-[#FFF9F5]"
    >
      <header className="flex items-center justify-between px-6 pt-8 pb-4">
        <button onClick={onBack} className="flex items-center justify-center w-12 h-12 rounded-full bg-white text-[#4A403A] shadow-sm">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-xl font-display font-semibold text-[#4A403A]">Create Scenario</h1>
        <div className="w-12"></div>
      </header>
      <main className="flex-1 flex flex-col px-6 pb-24 max-w-lg mx-auto w-full">
        <div className="flex justify-center mb-6 mt-2">
          <div className="relative w-32 h-32 rounded-full bg-[#E0F2F1] flex items-center justify-center shadow-sm">
            <FileEdit className="w-12 h-12 text-[#FF8E72]" />
            <div className="absolute -right-2 top-0 text-2xl animate-bounce">✨</div>
          </div>
        </div>
        <div className="space-y-8">
          <div className="flex flex-col gap-3">
            <label className="font-display text-2xl font-semibold text-[#4A403A] px-2">
              What do you want to practice?
            </label>
            <textarea 
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full bg-white text-[#4A403A] placeholder-[#9D8D85]/70 text-lg rounded-3xl p-6 min-h-[180px] border-none focus:ring-2 focus:ring-[#FF8E72]/20 shadow-sm resize-none transition-all outline-none" 
              placeholder="e.g. Asking for a refund at a clothing store because the zipper is broken..."
            />
          </div>
          <div className="flex flex-col gap-4">
            <label className="font-display text-xl font-semibold text-[#4A403A] px-2">
              Choose intensity
            </label>
            <div className="bg-white p-1.5 rounded-3xl shadow-sm flex relative h-16 ring-1 ring-black/5">
              <div className={cn(
                "absolute top-1.5 bottom-1.5 w-[calc(50%-6px)] bg-[#E0F2F1] rounded-2xl transition-all duration-300",
                difficulty === 'Easy' ? "left-1.5" : "left-[calc(50%+3px)]"
              )}></div>
              <button onClick={() => setDifficulty('Easy')} className="flex-1 flex items-center justify-center gap-2 relative z-10">
                <span className="text-lg">🌱</span>
                <span className="font-display font-bold text-[#4A403A] text-lg">Easy</span>
              </button>
              <button onClick={() => setDifficulty('Hard')} className="flex-1 flex items-center justify-center gap-2 relative z-10">
                <span className="text-lg">🔥</span>
                <span className="font-display font-bold text-[#4A403A] text-lg">Hard</span>
              </button>
            </div>
          </div>
        </div>
      </main>
      <div className="fixed bottom-0 left-0 w-full p-6 bg-gradient-to-t from-[#FFF9F5] via-[#FFF9F5] to-transparent">
        <div className="max-w-lg mx-auto">
          <button 
            disabled={isGenerating}
            onClick={onSubmit}
            className="w-full bg-[#FF8E72] text-white font-display font-bold text-lg py-4 rounded-3xl shadow-lg shadow-[#FF8E72]/20 flex items-center justify-center gap-3 active:scale-[0.98] transition-transform disabled:opacity-50"
          >
            {isGenerating ? <span className="animate-pulse">GENERATING...</span> : (
              <>
                <Sparkles className="w-5 h-5" />
                GENERATE CHAT
              </>
            )}
          </button>
        </div>
      </div>
    </motion.div>
  );
}

// Icon helper
function getIcon(name: string) {
  switch (name) {
    case 'coffee': return <Coffee className="w-6 h-6" />;
    case 'flight_takeoff': return <Plane className="w-6 h-6" />;
    case 'work': return <Briefcase className="w-6 h-6" />;
    case 'medical_services': return <Stethoscope className="w-6 h-6" />;
    case 'shopping_cart': return <ShoppingCart className="w-6 h-6" />;
    case 'favorite': return <Heart className="w-6 h-6" />;
    case 'support_agent': return <Headset className="w-6 h-6" />;
    case 'restaurant': return <Utensils className="w-6 h-6" />;
    case 'edit_note': return <FileEdit className="w-6 h-6" />;
    default: return <Leaf className="w-6 h-6" />;
  }
}
