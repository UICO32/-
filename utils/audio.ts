class AudioController {
  private ctx: AudioContext | null = null;
  private enabled: boolean = false;
  private bgmOscillators: OscillatorNode[] = [];
  private bgmGain: GainNode | null = null;
  private isBgmPlaying: boolean = false;
  private schedulerTimer: any = null;

  constructor() {
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioContextClass) {
        this.ctx = new AudioContextClass();
        this.enabled = true;
      }
    } catch (e) {
      console.warn('Web Audio API not supported', e);
    }
  }

  ensureContext() {
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  playTone(freq: number, type: OscillatorType, duration: number, vol: number = 0.1) {
    if (!this.ctx || !this.enabled) return;
    this.ensureContext();

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
    
    gain.gain.setValueAtTime(vol, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start();
    osc.stop(this.ctx.currentTime + duration);
  }

  toggleBGM(play: boolean) {
    if (!this.ctx || !this.enabled) return;
    
    if (play && !this.isBgmPlaying) {
      this.ensureContext();
      this.isBgmPlaying = true;
      
      this.bgmGain = this.ctx.createGain();
      this.bgmGain.gain.setValueAtTime(0.02, this.ctx.currentTime);
      this.bgmGain.connect(this.ctx.destination);

      // Play a simple 4-note loop melody
      const melody = [220, 261.63, 196, 220]; // A3, C4, G3, A3
      let step = 0;
      
      const playStep = () => {
        if (!this.isBgmPlaying) return;
        
        const osc = this.ctx!.createOscillator();
        const g = this.ctx!.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(melody[step], this.ctx!.currentTime);
        
        g.gain.setValueAtTime(0.02, this.ctx!.currentTime);
        g.gain.exponentialRampToValueAtTime(0.001, this.ctx!.currentTime + 1.5);
        
        osc.connect(g);
        g.connect(this.bgmGain!);
        
        osc.start();
        osc.stop(this.ctx!.currentTime + 1.5);
        
        step = (step + 1) % melody.length;
        this.schedulerTimer = setTimeout(playStep, 2000);
      };
      
      playStep();

    } else if (!play && this.isBgmPlaying) {
      this.isBgmPlaying = false;
      if (this.schedulerTimer) clearTimeout(this.schedulerTimer);
      if (this.bgmGain) this.bgmGain.disconnect();
    }
  }

  playSwipeStart() {
    if (!this.ctx) return;
    this.ensureContext();
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(100, this.ctx.currentTime);
    osc.frequency.linearRampToValueAtTime(200, this.ctx.currentTime + 0.1);
    gain.gain.setValueAtTime(0.05, this.ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0, this.ctx.currentTime + 0.1);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.1);
  }

  playSwipeSuccess() {
    this.playTone(440, 'square', 0.1, 0.05);
    setTimeout(() => this.playTone(880, 'square', 0.2, 0.05), 100);
  }

  playTypewriter() {
    this.playTone(800 + Math.random() * 200, 'square', 0.02, 0.01);
  }

  playSpeechBlip() {
    if (!this.ctx || !this.enabled) return;
    const freq = 300 + Math.random() * 200; 
    this.playTone(freq, 'square', 0.04, 0.02);
  }

  playCardAppear() {
    if (!this.ctx) return;
    this.ensureContext();
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.frequency.setValueAtTime(200, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(500, this.ctx.currentTime + 0.15);
    gain.gain.setValueAtTime(0.03, this.ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0, this.ctx.currentTime + 0.15);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.15);
  }

  playGameOver() {
    this.playTone(200, 'sawtooth', 1.2, 0.1);
  }

  playAlert() {
    this.playTone(500, 'square', 0.05, 0.03);
  }
}

export const audioManager = new AudioController();
