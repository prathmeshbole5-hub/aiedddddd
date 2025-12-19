import { useState, useEffect, useRef, useCallback } from "react";

// Extend Window interface for Web Speech API
declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}

interface UseSpeechToTextOptions {
  continuous?: boolean;
  interimResults?: boolean;
  lang?: string;
  onResult?: (text: string) => void;
}

interface UseSpeechToTextReturn {
  isListening: boolean;
  isSupported: boolean;
  error: string | null;
  transcript: string;
  interimTranscript: string;
  startListening: () => void;
  stopListening: () => void;
  resetTranscript: () => void;
}

export const useSpeechToText = (
  optionsOrCallback?: UseSpeechToTextOptions | ((text: string) => void),
  langParam: string = "en-US"
): UseSpeechToTextReturn => {
  // Configurable options with backward compatibility
  const options: UseSpeechToTextOptions = typeof optionsOrCallback === 'function'
    ? { onResult: optionsOrCallback, lang: langParam, continuous: false, interimResults: false }
    : { lang: "en-US", continuous: false, interimResults: false, ...optionsOrCallback };

  const [isListening, setIsListening] = useState(false);
  const [isSupported, setIsSupported] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [transcript, setTranscript] = useState("");
  const [interimTranscript, setInterimTranscript] = useState("");

  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

    if (SpeechRecognition) {
      setIsSupported(true);
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = options.continuous;
      recognitionRef.current.interimResults = options.interimResults;
      recognitionRef.current.lang = options.lang;

      recognitionRef.current.onresult = (event: any) => {
        let finalChunk = '';
        let interimChunk = '';

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalChunk += event.results[i][0].transcript;
          } else {
            interimChunk += event.results[i][0].transcript;
          }
        }

        if (finalChunk) {
          setTranscript(prev => {
            const newValue = prev + (prev ? ' ' : '') + finalChunk;
            if (options.onResult) options.onResult(finalChunk);
            return newValue;
          });
          setInterimTranscript('');
        } else {
          setInterimTranscript(interimChunk);
        }

        if (!options.continuous && finalChunk) {
          stopListening();
        }
      };

      recognitionRef.current.onerror = (event: any) => {
        console.error("Speech recognition error:", event.error);
        if (event.error === 'no-speech') return;

        if (event.error === 'not-allowed') {
          setError("Microphone permission denied");
        } else {
          setError(`Error: ${event.error}`);
        }
        setIsListening(false);
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
      };
    } else {
      setIsSupported(false);
      setError("Speech recognition not supported");
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.abort();
      }
    };
  }, [options.lang, options.continuous, options.interimResults]);

  const startListening = useCallback(() => {
    if (!isSupported || !recognitionRef.current) {
      setError("Not supported");
      return;
    }
    try {
      setError(null);
      recognitionRef.current.start();
      setIsListening(true);
    } catch (err: any) {
      console.error("Start error:", err);
      if (err.name === 'NotAllowedError') {
        setError("Permission denied");
      } else if (err.message && err.message.includes('started')) {
        // unexpected state, assume listening
        setIsListening(true);
      } else {
        setError("Could not start");
      }
    }
  }, [isSupported]);

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
    }
  }, []);

  const resetTranscript = useCallback(() => {
    setTranscript("");
    setInterimTranscript("");
  }, []);

  return {
    isListening,
    isSupported,
    error,
    transcript,
    interimTranscript,
    startListening,
    stopListening,
    resetTranscript
  };
};
