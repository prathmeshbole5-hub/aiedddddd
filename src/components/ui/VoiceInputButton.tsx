import React from 'react';
import { useSpeechToText } from '../../hooks/useSpeechToText';

interface VoiceInputButtonProps {
    onTranscript: (text: string) => void;
    className?: string;
    language?: string;
}

const VoiceInputButton: React.FC<VoiceInputButtonProps> = ({
    onTranscript,
    className = '',
    language = 'en-US',
}) => {
    const { isListening, isSupported, error, startListening, stopListening } = useSpeechToText(
        onTranscript,
        language
    );

    const handleClick = () => {
        if (isListening) {
            stopListening();
        } else {
            startListening();
        }
    };

    if (!isSupported) {
        return (
            <div className={`text-xs text-slate-400 italic ${className}`}>
                Voice input not supported
            </div>
        );
    }

    return (
        <div className={`flex items-center gap-2 ${className}`}>
            <button
                type="button"
                onClick={handleClick}
                className={`w-9 h-9 rounded-full flex items-center justify-center transition-all shadow-sm ${
                    isListening
                        ? 'bg-red-500 text-white animate-pulse'
                        : 'bg-white border border-slate-200 text-slate-500 hover:text-slate-900 hover:border-slate-900'
                }`}
                title={isListening ? 'Stop listening' : 'Start voice input'}
            >
                <i className={`fas fa-microphone text-sm`}></i>
            </button>
            {isListening && (
                <span className="text-xs font-medium text-slate-600 animate-pulse">
                    Listening...
                </span>
            )}
            {error && !isListening && (
                <span className="text-xs text-red-500">{error}</span>
            )}
        </div>
    );
};

export default VoiceInputButton;
