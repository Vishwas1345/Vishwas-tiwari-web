import { control } from "@/brain/control";

/** Small sounds made on the spot, so there is nothing to download. Off until the visitor turns them on. */
let audio: AudioContext | undefined, out: GainNode | undefined, note = 0;
const SCALE = [0, 3, 5, 7, 10, 12, 15, 17]; // any of these sound good together

const tone = (pitch: number, wait: number, long: number, loud: number, kind: OscillatorType = "sine") => {
  const at = audio!.currentTime + wait, wave = audio!.createOscillator(), level = audio!.createGain();
  wave.type = kind;
  wave.frequency.value = pitch;
  level.gain.setValueAtTime(0, at);
  level.gain.linearRampToValueAtTime(loud, at + 0.015);
  level.gain.exponentialRampToValueAtTime(0.0001, at + long);
  wave.connect(level).connect(out!);
  wave.start(at);
  wave.stop(at + long);
};
const step = (n: number) => 220 * 2 ** (SCALE[n % SCALE.length] / 12);

const whoosh = () => {
  const long = 1.5, noise = audio!.createBuffer(1, audio!.sampleRate * long, audio!.sampleRate), data = noise.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const from = audio!.createBufferSource(), filter = audio!.createBiquadFilter(), level = audio!.createGain(), at = audio!.currentTime;
  from.buffer = noise;
  filter.type = "bandpass";
  filter.Q.value = 1.2;
  filter.frequency.setValueAtTime(180, at);
  filter.frequency.exponentialRampToValueAtTime(1900, at + long * 0.5);
  filter.frequency.exponentialRampToValueAtTime(160, at + long);
  level.gain.setValueAtTime(0.0001, at);
  level.gain.exponentialRampToValueAtTime(0.32, at + long * 0.5);
  level.gain.exponentialRampToValueAtTime(0.0001, at + long);
  from.connect(filter).connect(level).connect(out!);
  from.start();
};

const hear = (what: "build" | "dive" | "tap") => {
  if (what === "dive") whoosh();
  else if (what === "tap") tone(step(note++) * 2, 0, 0.7, 0.1, "triangle");
  else for (let i = 0; i < 4; i++) tone(step(note + i * 2), i * 0.09, 1.3, 0.06);
};

export const setSound = (on: boolean) => {
  if (on && !audio) {
    audio = new AudioContext();
    out = audio.createGain();
    out.connect(audio.destination);
    // A quiet hum under everything
    for (const pitch of [55, 55.4, 82.5]) {
      const wave = audio.createOscillator(), level = audio.createGain();
      wave.frequency.value = pitch;
      level.gain.value = 0.035;
      wave.connect(level).connect(out);
      wave.start();
    }
  }
  if (!audio) return;
  control.hear = on ? hear : null;
  if (on) audio.resume().then(() => hear("build"));
  else audio.suspend();
};
