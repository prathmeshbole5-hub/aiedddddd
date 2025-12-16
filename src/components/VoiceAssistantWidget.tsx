import React, { useState } from "react";
import VoiceAssistantPanel from "./VoiceAssistantPanel";

const VoiceAssistantWidget: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      {/* Floating Widget Button */}
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 w-16 h-16 bg-slate-900 text-white rounded-full shadow-2xl hover:shadow-3xl hover:scale-110 transition-all duration-300 flex items-center justify-center z-30 group"
        title="Smart Voice Assistant"
      >
        <i className="fas fa-robot text-2xl group-hover:scale-110 transition-transform"></i>
        
        {/* Tooltip */}
        <div className="absolute bottom-full right-0 mb-2 px-3 py-2 bg-slate-900 text-white text-sm font-medium rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
          Smart Voice Assistant
          <div className="absolute top-full right-4 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-slate-900"></div>
        </div>

        {/* Pulse Animation */}
        <span className="absolute inset-0 rounded-full bg-slate-900 animate-ping opacity-20"></span>
      </button>

      {/* Assistant Panel */}
      <VoiceAssistantPanel isOpen={isOpen} onClose={() => setIsOpen(false)} />
    </>
  );
};

export default VoiceAssistantWidget;
