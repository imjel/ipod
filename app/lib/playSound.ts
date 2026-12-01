export const SCROLL_SOUND_URL = "/assets/ipod_sound.mp3";

let ctx: AudioContext | null = null;
const buffers = new Map<string, Promise<AudioBuffer>>();

function getContext(): AudioContext {
  if (!ctx) {
    ctx = new AudioContext();
    document.addEventListener("pointerdown", () => ctx!.resume(), {
      once: true,
    });
    document.addEventListener("keydown", () => ctx!.resume(), { once: true });
  }
  return ctx;
}

export function loadSound(url: string) {
  let audioBuffer = buffers.get(url);
  if (!audioBuffer) {
    audioBuffer = fetch(url)
      .then((response) => {
        if (!response.ok) throw new Error(`${response.status} loading ${url}`);
        return response.arrayBuffer();
      })
      .then((data) => getContext().decodeAudioData(data));
    audioBuffer.catch(() => {
      buffers.delete(url);
    });
    buffers.set(url, audioBuffer);
  }
  return audioBuffer;
}

export async function playSound(url: string, volume = 1) {
  const context = getContext();
  if (context.state === "suspended") context.resume();
  try {
    const buffer = await loadSound(url);
    const source = context.createBufferSource();
    const gain = context.createGain();
    gain.gain.value = volume;
    source.buffer = buffer;
    source.connect(gain).connect(context.destination);
    source.start();
  } catch (error) {
    console.error("playSound function failed", error);
  }
}
