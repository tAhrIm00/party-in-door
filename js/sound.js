// Short tones made by the browser, so there are no sound files to license.
const TUNES = { tick: [[520, 0, 0.08]], got: [[660, 0, 0.1], [990, 0.1, 0.16]], pass: [[260, 0, 0.18]], slip: [[180, 0, 0.35]], end: [[780, 0, 0.18], [620, 0.2, 0.18], [440, 0.4, 0.45]] };
let audio;

export function play(name) {
  try {
    audio ??= new AudioContext();
    audio.resume();
    for (const [pitch, wait, length] of TUNES[name]) {
      const from = audio.currentTime + wait;
      const tone = audio.createOscillator();
      const volume = audio.createGain();
      tone.type = 'triangle';
      tone.frequency.value = pitch;
      volume.gain.setValueAtTime(0.25, from);
      volume.gain.exponentialRampToValueAtTime(0.001, from + length);
      tone.connect(volume).connect(audio.destination);
      tone.start(from);
      tone.stop(from + length);
    }
  } catch { /* No sound is fine; the screen shows the same thing. */ }
}

// Plays one of the recorded sounds, from the start. A new one stops the last one.
let file;
export function playFile(id) {
  file?.pause();
  file = new Audio(`sounds/${id}.mp3`);
  file.play().catch(() => {});
}
export const stopFile = () => file?.pause();
