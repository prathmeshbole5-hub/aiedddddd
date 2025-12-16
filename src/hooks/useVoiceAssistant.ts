import { useState, useCallback } from "react";

export interface Message {
  role: "user" | "assistant";
  content: string;
  timestamp: string;
}

export interface PersonaSettings {
  style?: string;
  focus?: string;
}

export type Mood = "neutral" | "confused" | "bored" | "excited";

interface UseVoiceAssistantReturn {
  messages: Message[];
  isLoading: boolean;
  error: string | null;
  mood: Mood;
  persona: PersonaSettings;
  sendMessage: (content: string) => Promise<void>;
  setMood: (mood: Mood) => void;
  updatePersona: (settings: Partial<PersonaSettings>) => void;
  clearChat: () => void;
}

export const useVoiceAssistant = (): UseVoiceAssistantReturn => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mood, setMood] = useState<Mood>("neutral");
  const [persona, setPersona] = useState<PersonaSettings>({});

  const sendMessage = useCallback(
    async (content: string) => {
      if (!content.trim()) return;

      // Add user message to chat
      const userMessage: Message = {
        role: "user",
        content: content.trim(),
        timestamp: new Date().toISOString(),
      };

      setMessages((prev) => [...prev, userMessage]);
      setIsLoading(true);
      setError(null);

      try {
        // Prepare chat history for API (exclude the current message)
        const chatHistory = messages.map((msg) => ({
          role: msg.role,
          content: msg.content,
        }));

        // Call the backend API
        const response = await fetch("/api/voice-assistant", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            message: content.trim(),
            chatHistory,
            mood,
            persona,
          }),
        });

        if (!response.ok) {
          throw new Error("Failed to get response from assistant");
        }

        const data = await response.json();

        // Add assistant response to chat
        const assistantMessage: Message = {
          role: "assistant",
          content: data.reply,
          timestamp: data.timestamp || new Date().toISOString(),
        };

        setMessages((prev) => [...prev, assistantMessage]);
      } catch (err) {
        console.error("Voice assistant error:", err);
        setError(
          err instanceof Error
            ? err.message
            : "Failed to get response. Please try again."
        );

        // Add error message to chat
        const errorMessage: Message = {
          role: "assistant",
          content:
            "I'm sorry, I encountered an error. Please try again or rephrase your question.",
          timestamp: new Date().toISOString(),
        };
        setMessages((prev) => [...prev, errorMessage]);
      } finally {
        setIsLoading(false);
      }
    },
    [messages, mood, persona]
  );

  const updatePersona = useCallback((settings: Partial<PersonaSettings>) => {
    setPersona((prev) => ({ ...prev, ...settings }));
  }, []);

  const clearChat = useCallback(() => {
    setMessages([]);
    setError(null);
  }, []);

  return {
    messages,
    isLoading,
    error,
    mood,
    persona,
    sendMessage,
    setMood,
    updatePersona,
    clearChat,
  };
};
