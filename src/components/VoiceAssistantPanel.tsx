import React, { useRef, useEffect } from "react";
import { useVoiceAssistant, type Mood } from "../hooks/useVoiceAssistant";
import VoiceInputButton from "./ui/VoiceInputButton";

interface VoiceAssistantPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

const VoiceAssistantPanel: React.FC<VoiceAssistantPanelProps> = ({
  isOpen,
  onClose,
}) => {
  const {
    messages,
    isLoading,
    mood,
    sendMessage,
    setMood,
    updatePersona,
  } = useVoiceAssistant();

  const [inputText, setInputText] = React.useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = () => {
    if (inputText.trim() && !isLoading) {
      sendMessage(inputText);
      setInputText("");
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleQuickAction = (action: string) => {
    sendMessage(action);
  };

  const handleVoiceTranscript = (text: string) => {
    setInputText((prev) => (prev ? `${prev} ${text}` : text));
  };

  const quickActions = [
    "Explain a concept",
    "Customize avatar style",
    "Generate quiz",
    "Create a lesson",
  ];

  const moodOptions: { value: Mood; label: string; icon: string }[] = [
    { value: "neutral", label: "Neutral", icon: "fa-smile" },
    { value: "confused", label: "Confused", icon: "fa-question-circle" },
    { value: "bored", label: "Bored", icon: "fa-meh" },
    { value: "excited", label: "Excited", icon: "fa-grin-stars" },
  ];

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/30 backdrop-blur-sm z-40 transition-opacity"
        onClick={onClose}
      />

      {/* Panel */}
      <div className="fixed right-4 bottom-4 top-4 w-full max-w-md bg-white rounded-2xl shadow-2xl z-50 flex flex-col border border-slate-200">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-slate-900 rounded-full flex items-center justify-center">
              <i className="fas fa-robot text-white text-lg"></i>
            </div>
            <h3 className="text-xl font-bold text-slate-900">
              AI Teaching Assistant
            </h3>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full hover:bg-slate-100 flex items-center justify-center transition-colors"
            title="Close"
          >
            <i className="fas fa-times text-slate-500"></i>
          </button>
        </div>

        {/* Mood Selector */}
        <div className="px-6 py-4 border-b border-slate-100 bg-slate-50">
          <p className="text-xs font-semibold text-slate-600 mb-2">
            How are you feeling?
          </p>
          <div className="flex gap-2">
            {moodOptions.map((option) => (
              <button
                key={option.value}
                onClick={() => setMood(option.value)}
                className={`flex-1 px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                  mood === option.value
                    ? "bg-slate-900 text-white shadow-md"
                    : "bg-white text-slate-600 hover:bg-slate-100 border border-slate-200"
                }`}
              >
                <i className={`fas ${option.icon} mr-1`}></i>
                {option.label}
              </button>
            ))}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="px-6 py-3 border-b border-slate-100">
          <div className="flex flex-wrap gap-2">
            {quickActions.map((action) => (
              <button
                key={action}
                onClick={() => handleQuickAction(action)}
                disabled={isLoading}
                className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-full text-xs font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {action}
              </button>
            ))}
          </div>
        </div>

        {/* Chat Messages */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center text-slate-400 space-y-3">
              <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center">
                <i className="fas fa-comments text-3xl opacity-30"></i>
              </div>
              <div>
                <p className="font-medium text-slate-600">
                  Start a conversation!
                </p>
                <p className="text-sm mt-1">
                  Ask me anything about teaching, concepts, or learning.
                </p>
              </div>
            </div>
          ) : (
            <>
              {messages.map((message, index) => (
                <div
                  key={index}
                  className={`flex ${
                    message.role === "user" ? "justify-end" : "justify-start"
                  }`}
                >
                  <div
                    className={`max-w-[80%] rounded-2xl px-4 py-3 ${
                      message.role === "user"
                        ? "bg-slate-900 text-white"
                        : "bg-slate-100 text-slate-900"
                    }`}
                  >
                    <p className="text-sm leading-relaxed whitespace-pre-wrap">
                      {message.content}
                    </p>
                  </div>
                </div>
              ))}
              {isLoading && (
                <div className="flex justify-start">
                  <div className="bg-slate-100 rounded-2xl px-4 py-3">
                    <div className="flex gap-1">
                      <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce"></div>
                      <div
                        className="w-2 h-2 bg-slate-400 rounded-full animate-bounce"
                        style={{ animationDelay: "0.1s" }}
                      ></div>
                      <div
                        className="w-2 h-2 bg-slate-400 rounded-full animate-bounce"
                        style={{ animationDelay: "0.2s" }}
                      ></div>
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </>
          )}
        </div>

        {/* Input Footer */}
        <div className="p-4 border-t border-slate-200 bg-white">
          <div className="flex gap-2">
            <div className="flex-1 relative">
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Type your message..."
                disabled={isLoading}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 pr-12 text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              />
              <div className="absolute right-2 top-1/2 -translate-y-1/2">
                <VoiceInputButton
                  onTranscript={handleVoiceTranscript}
                  language="en-US"
                />
              </div>
            </div>
            <button
              onClick={handleSend}
              disabled={!inputText.trim() || isLoading}
              className="w-12 h-12 bg-slate-900 text-white rounded-xl hover:bg-slate-800 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center shadow-lg"
              title="Send message"
            >
              <i className="fas fa-paper-plane"></i>
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default VoiceAssistantPanel;
