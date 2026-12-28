import { soundEngine } from './soundEngine';

interface NarrationCallbacks {
  onSpeakingChange?: (speaking: boolean) => void;
  onLoadingChange?: (loading: boolean) => void;
  onEnded?: () => void;
  onFallbackNotice?: (msg: string | null) => void;
}

class NarrationManager {
  private audioEl: HTMLAudioElement | null = null;
  private urlCache = new Map<string, string>();
  private enabled = false;
  private activeToken = 0;
  private abortController: AbortController | null = null;
  private isPaused = false;
  private callbacks: NarrationCallbacks = {};

  public setCallbacks(cbs: NarrationCallbacks): void {
    this.callbacks = cbs;
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  public setEnabled(next: boolean): void {
    this.enabled = next;
    if (!next) {
      this.stop();
    }
  }

  public stop(): void {
    this.activeToken += 1;
    if (this.abortController) {
      this.abortController.abort();
      this.abortController = null;
    }
    if (this.audioEl) {
      this.audioEl.onended = null;
      this.audioEl.onerror = null;
      this.audioEl.pause();
      this.audioEl.currentTime = 0;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    this.isPaused = false;
    this.callbacks.onLoadingChange?.(false);
    this.callbacks.onSpeakingChange?.(false);
    soundEngine.setDucked(false);
  }

  public pause(): void {
    this.isPaused = true;
    if (this.audioEl && !this.audioEl.paused) {
      this.audioEl.pause();
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window && window.speechSynthesis.speaking) {
      window.speechSynthesis.pause();
    }
    soundEngine.setDucked(false);
    this.callbacks.onSpeakingChange?.(false);
  }

  public resume(): void {
    if (!this.enabled) return;
    this.isPaused = false;
    if (this.audioEl && this.audioEl.src && this.audioEl.paused && !this.audioEl.ended) {
      soundEngine.setDucked(true);
      this.callbacks.onSpeakingChange?.(true);
      void this.audioEl.play().catch(() => {
        soundEngine.setDucked(false);
        this.callbacks.onSpeakingChange?.(false);
      });
      return;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window && window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
      soundEngine.setDucked(true);
      this.callbacks.onSpeakingChange?.(true);
    }
  }

  private base64ToBlobUrl(base64: string, mimeType: string): string {
    const binary = window.atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    const blob = new Blob([bytes], { type: mimeType });
    return URL.createObjectURL(blob);
  }

  public async prefetch(sceneId: number, text: string, style: string): Promise<void> {
    const key = `${sceneId}`;
    if (this.urlCache.has(key)) return;
    try {
      const res = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sceneId: key, text, style }),
      });
      if (!res.ok) return;
      const data = (await res.json()) as { audioBase64?: string; mimeType?: string };
      if (data.audioBase64) {
        const blobUrl = this.base64ToBlobUrl(data.audioBase64, data.mimeType || 'audio/wav');
        this.urlCache.set(key, blobUrl);
      }
    } catch {
      // Silent prefetch failure; active playback will retry or fall back
    }
  }

  private speakWithBrowserFallback(text: string, token: number): void {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      this.callbacks.onEnded?.();
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    const voices = window.speechSynthesis.getVoices();
    const preferred =
      voices.find((v) => /Samantha|Victoria|Karen|Moira|Tessa|Zira|Google UK English Female|Microsoft Aria/i.test(v.name)) ||
      voices.find((v) => /^en/i.test(v.lang) && /female/i.test(v.name)) ||
      voices.find((v) => /^en-(GB|US|AU)/i.test(v.lang)) ||
      voices[0];
    if (preferred) utterance.voice = preferred;
    utterance.rate = 0.94;
    utterance.pitch = 1.02;

    utterance.onstart = () => {
      if (token !== this.activeToken) return;
      soundEngine.setDucked(true);
      this.callbacks.onSpeakingChange?.(true);
    };
    utterance.onend = () => {
      if (token !== this.activeToken) return;
      soundEngine.setDucked(false);
      this.callbacks.onSpeakingChange?.(false);
      this.callbacks.onEnded?.();
    };
    utterance.onerror = () => {
      if (token !== this.activeToken) return;
      soundEngine.setDucked(false);
      this.callbacks.onSpeakingChange?.(false);
    };

    window.speechSynthesis.speak(utterance);
  }

  public async playScene(sceneId: number, text: string, style: string): Promise<void> {
    this.stop();
    if (!this.enabled) return;

    const token = this.activeToken;
    const key = `${sceneId}`;

    let blobUrl = this.urlCache.get(key);
    if (!blobUrl) {
      this.callbacks.onLoadingChange?.(true);
      this.abortController = new AbortController();
      try {
        const res = await fetch('/api/tts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ sceneId: key, text, style }),
          signal: this.abortController.signal,
        });
        if (token !== this.activeToken) return;
        if (!res.ok) {
          throw new Error(`TTS HTTP ${res.status}`);
        }
        const data = (await res.json()) as { audioBase64?: string; mimeType?: string };
        if (!data.audioBase64) throw new Error('Missing audio payload');
        blobUrl = this.base64ToBlobUrl(data.audioBase64, data.mimeType || 'audio/wav');
        this.urlCache.set(key, blobUrl);
        this.callbacks.onFallbackNotice?.(null);
      } catch (err) {
        if (token !== this.activeToken) return;
        if (err instanceof DOMException && err.name === 'AbortError') return;
        this.callbacks.onLoadingChange?.(false);
        this.callbacks.onFallbackNotice?.('Using browser voice narration');
        if (!this.isPaused) {
          this.speakWithBrowserFallback(text, token);
        }
        return;
      } finally {
        if (token === this.activeToken) {
          this.callbacks.onLoadingChange?.(false);
        }
      }
    }

    if (token !== this.activeToken || this.isPaused) return;

    if (!this.audioEl) {
      this.audioEl = new Audio();
      this.audioEl.preload = 'auto';
    }
    this.audioEl.src = blobUrl;
    this.audioEl.onended = () => {
      if (token !== this.activeToken) return;
      soundEngine.setDucked(false);
      this.callbacks.onSpeakingChange?.(false);
      this.callbacks.onEnded?.();
    };
    this.audioEl.onerror = () => {
      if (token !== this.activeToken) return;
      soundEngine.setDucked(false);
      this.callbacks.onSpeakingChange?.(false);
      this.speakWithBrowserFallback(text, token);
    };

    try {
      soundEngine.setDucked(true);
      this.callbacks.onSpeakingChange?.(true);
      await this.audioEl.play();
    } catch {
      if (token !== this.activeToken) return;
      soundEngine.setDucked(false);
      this.callbacks.onSpeakingChange?.(false);
    }
  }
}

export const narrationManager = new NarrationManager();
