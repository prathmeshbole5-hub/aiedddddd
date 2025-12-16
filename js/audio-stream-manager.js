// Audio Stream Manager
// Handles audio playback, streaming, and synchronization with lip-sync

class AudioStreamManager {
  constructor() {
    this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
    this.sourceNode = null;
    this.gainNode = this.audioContext.createGain();
    this.analyzerNode = this.audioContext.createAnalyser();
    this.isPlaying = false;
    this.isPaused = false;
    this.currentPlaybackTime = 0;
    this.currentAudio = null;
    this.listeners = [];
    this.playbackSpeed = 1.0;

    // Connect nodes
    this.gainNode.connect(this.analyzerNode);
    this.analyzerNode.connect(this.audioContext.destination);

    // Setup visualization data
    this.analyzerNode.fftSize = 256;
    this.dataArray = new Uint8Array(this.analyzerNode.frequencyBinCount);
  }

  // Create AudioBuffer from blob
  async createAudioBuffer(blob) {
    const arrayBuffer = await blob.arrayBuffer();
    return await this.audioContext.decodeAudioData(arrayBuffer);
  }

  // Play audio buffer with lip-sync
  async play(audioBuffer, lipSyncCallback, options = {}) {
    const { startTime = 0, onStart, onEnd } = options;

    // Stop current playback
    if (this.sourceNode) {
      this.sourceNode.stop();
    }

    // Create new source
    this.sourceNode = this.audioContext.createBufferSource();
    this.sourceNode.buffer = audioBuffer;
    this.sourceNode.playbackRate.value = this.playbackSpeed;

    // Connect to gain node
    this.sourceNode.connect(this.gainNode);

    // Setup end callback
    this.sourceNode.onended = () => {
      this.isPlaying = false;
      this.isPaused = false;
      this.currentPlaybackTime = 0;
      if (onEnd) onEnd();
    };

    // Calculate duration
    const duration = audioBuffer.duration * 1000 / this.playbackSpeed;

    // Start playback
    this.sourceNode.start(0, startTime);
    this.isPlaying = true;
    this.isPaused = false;

    if (onStart) onStart();

    // Synchronize lip-sync with playback
    await this.synchronizeLipSync(duration, lipSyncCallback);
  }

  // Play from URL (streaming)
  async playFromURL(url, lipSyncCallback, options = {}) {
    try {
      const response = await fetch(url);
      const blob = await response.blob();
      const audioBuffer = await this.createAudioBuffer(blob);
      return await this.play(audioBuffer, lipSyncCallback, options);
    } catch (error) {
      console.error('Error playing audio from URL:', error);
    }
  }

  // Stream audio chunk (for real-time TTS)
  async streamAudioChunk(audioBlob, lipSyncCallback) {
    try {
      const audioBuffer = await this.createAudioBuffer(audioBlob);
      return await this.play(audioBuffer, lipSyncCallback);
    } catch (error) {
      console.error('Error streaming audio chunk:', error);
    }
  }

  // Pause playback
  pause() {
    if (this.sourceNode && this.isPlaying) {
      this.currentPlaybackTime = this.audioContext.currentTime;
      this.sourceNode.stop();
      this.isPlaying = false;
      this.isPaused = true;
    }
  }

  // Resume playback
  resume() {
    if (this.isPaused && this.sourceNode) {
      this.sourceNode = this.audioContext.createBufferSource();
      this.sourceNode.buffer = this.currentAudio;
      this.sourceNode.connect(this.gainNode);
      this.sourceNode.start(0, this.currentPlaybackTime);
      this.isPlaying = true;
      this.isPaused = false;
    }
  }

  // Stop playback
  stop() {
    if (this.sourceNode) {
      this.sourceNode.stop();
      this.isPlaying = false;
      this.isPaused = false;
      this.currentPlaybackTime = 0;
    }
  }

  // Set volume (0.0 to 1.0)
  setVolume(volume) {
    this.gainNode.gain.setValueAtTime(volume, this.audioContext.currentTime);
  }

  // Set playback speed (0.5 to 2.0)
  setPlaybackSpeed(speed) {
    this.playbackSpeed = Math.max(0.5, Math.min(2.0, speed));
    if (this.sourceNode) {
      this.sourceNode.playbackRate.value = this.playbackSpeed;
    }
  }

  // Get frequency data for visualization
  getFrequencyData() {
    this.analyzerNode.getByteFrequencyData(this.dataArray);
    return Array.from(this.dataArray);
  }

  // Synchronize lip-sync with audio playback
  async synchronizeLipSync(duration, lipSyncCallback) {
    const startTime = Date.now();

    const sync = () => {
      if (!this.isPlaying) return;

      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);

      // Call lip-sync callback with progress
      if (lipSyncCallback) {
        lipSyncCallback(progress, elapsed);
      }

      if (progress < 1) {
        requestAnimationFrame(sync);
      }
    };

    requestAnimationFrame(sync);
  }

  // Get playback time in seconds
  getPlaybackTime() {
    return this.audioContext.currentTime;
  }

  // Get total duration
  getTotalDuration(audioBuffer) {
    return audioBuffer ? audioBuffer.duration : 0;
  }

  // Add playback event listener
  addEventListener(event, callback) {
    this.listeners.push({ event, callback });
  }

  // Emit event
  emit(event, data) {
    this.listeners
      .filter(l => l.event === event)
      .forEach(l => l.callback(data));
  }

  // Download audio as MP3
  async downloadAsMP3(audioBuffer, filename = 'audio.mp3') {
    // Note: This requires a library like wav-to-mp3 or ffmpeg.wasm
    // For now, provide WAV download as alternative
    const wavBlob = this.audioBufferToWAV(audioBuffer);
    this.downloadBlob(wavBlob, filename.replace('.mp3', '.wav'));
  }

  // Convert AudioBuffer to WAV
  audioBufferToWAV(audioBuffer) {
    const numberOfChannels = audioBuffer.numberOfChannels;
    const sampleRate = audioBuffer.sampleRate;
    const format = 1; // PCM
    const bitDepth = 16;

    const bytesPerSample = bitDepth / 8;
    const blockAlign = numberOfChannels * bytesPerSample;

    const channels = [];
    for (let i = 0; i < numberOfChannels; i++) {
      channels.push(audioBuffer.getChannelData(i));
    }

    const interleaved = new Float32Array(audioBuffer.length * numberOfChannels);
    let index = 0;
    const channelLength = audioBuffer.length;

    for (let i = 0; i < channelLength; i++) {
      for (let channel = 0; channel < numberOfChannels; channel++) {
        interleaved[index++] = channels[channel][i];
      }
    }

    const dataLength = interleaved.length * bytesPerSample;
    const buffer = new ArrayBuffer(44 + dataLength);
    const view = new DataView(buffer);

    const writeString = (offset, string) => {
      for (let i = 0; i < string.length; i++) {
        view.setUint8(offset + i, string.charCodeAt(i));
      }
    };

    const floatTo16BitPCM = (output, offset, input) => {
      for (let i = 0; i < input.length; i++, offset += 2) {
        const s = Math.max(-1, Math.min(1, input[i]));
        output.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7FFF, true);
      }
    };

    writeString(0, 'RIFF');
    view.setUint32(4, 36 + dataLength, true);
    writeString(8, 'WAVE');

    writeString(12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, format, true);
    view.setUint16(22, numberOfChannels, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * blockAlign, true);
    view.setUint16(32, blockAlign, true);
    view.setUint16(34, bitDepth, true);

    writeString(36, 'data');
    view.setUint32(40, dataLength, true);
    floatTo16BitPCM(view, 44, interleaved);

    return new Blob([buffer], { type: 'audio/wav' });
  }

  // Download blob
  downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  // Generate timeline with speaker metadata
  generateTimeline(utterances) {
    const timeline = [];
    let currentTime = 0;

    for (const utterance of utterances) {
      timeline.push({
        startTime: currentTime,
        endTime: currentTime + utterance.duration,
        text: utterance.text,
        speaker: utterance.speaker,
        emotion: utterance.emotion || 'neutral'
      });
      currentTime += utterance.duration;
    }

    return timeline;
  }

  // Captions/subtitles support
  generateCaptions(timeline) {
    const captions = [];
    let count = 1;

    for (const segment of timeline) {
      const startTime = this.formatSRTTime(segment.startTime);
      const endTime = this.formatSRTTime(segment.endTime);

      captions.push(
        `${count}\n${startTime} --> ${endTime}\n${segment.text}\n`
      );
      count++;
    }

    return captions.join('\n');
  }

  // Format time for SRT format
  formatSRTTime(seconds) {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);
    const ms = Math.floor((seconds % 1) * 1000);

    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')},${String(ms).padStart(3, '0')}`;
  }

  // Export audio as SRT
  exportSRT(timeline, filename = 'subtitles.srt') {
    const srtContent = this.generateCaptions(timeline);
    const blob = new Blob([srtContent], { type: 'text/plain' });
    this.downloadBlob(blob, filename);
  }
}

// Initialize global instance
window.audioStreamManager = new AudioStreamManager();
console.log('🔊 Audio Stream Manager initialized');
