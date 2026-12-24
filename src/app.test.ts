// @vitest-environment jsdom
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import main from "./app";

// Each song and the BPM that Spotify gives for it
const songs: Record<string, number> = { slow: 75.5, pedro: 151, fast: 302 };

let isPaused: boolean;
let listeners: Record<string, (() => void)[]>;
const getAudioData = vi.fn();

// Spotify draws a new cover, with its own link in it
function drawCover() {
  document.body.innerHTML =
    '<div class="main-nowPlayingWidget-coverArt"><a href="#album">Album</a></div>';
}

function raccoon() {
  return document.querySelector<HTMLVideoElement>("video")!;
}

// Like Spicetify: the event comes after the player has the new song
function skipTo(song: string) {
  Spicetify.Player.data.item.uri = song;
  listeners.songchange.forEach((listener) => listener());
}

function setPaused(paused: boolean) {
  isPaused = paused;
  listeners.onplaypause.forEach((listener) => listener());
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.spyOn(console, "info").mockImplementation(() => {});
  // A new body per test: the raccoon of an earlier test keeps watching the old one
  document.body = document.createElement("body");
  isPaused = false;
  listeners = { songchange: [], onplaypause: [] };
  getAudioData.mockReset().mockImplementation(async () => ({
    track: { tempo: songs[Spicetify.Player.data.item.uri] },
  }));
  vi.stubGlobal("Spicetify", {
    getAudioData,
    Player: {
      data: { item: { uri: "slow" } },
      isPlaying: () => !isPaused,
      addEventListener: (type: string, listener: () => void) =>
        listeners[type].push(listener),
    },
  });
  // jsdom has no media player
  vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue();
  vi.spyOn(HTMLMediaElement.prototype, "pause").mockReturnValue();
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

test("a new song gets its speed", async () => {
  drawCover();
  main();
  await vi.advanceTimersByTimeAsync(100);
  skipTo("fast");
  await vi.advanceTimersByTimeAsync(100);
  expect(raccoon().playbackRate).toBe(2);
});

test("a song without a BPM plays at normal speed", async () => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  drawCover();
  main();
  await vi.advanceTimersByTimeAsync(100);
  skipTo("fast");
  await vi.advanceTimersByTimeAsync(100);
  getAudioData.mockRejectedValue("URI is invalid.");
  skipTo("podcast");
  await vi.advanceTimersByTimeAsync(2000);
  expect(raccoon().playbackRate).toBe(1);
});

test("the raccoon pauses and plays with the player", async () => {
  drawCover();
  main();
  await vi.advanceTimersByTimeAsync(100);
  setPaused(true);
  expect(raccoon().pause).toHaveBeenCalledTimes(1);
  vi.mocked(raccoon().play).mockClear();
  setPaused(false);
  expect(raccoon().play).toHaveBeenCalledTimes(1);
});

test("the song that is already loaded gets its speed", async () => {
  drawCover();
  main();
  await vi.advanceTimersByTimeAsync(100);
  expect(raccoon().playbackRate).toBe(0.5);
});

test("a late answer for a skipped song does not change the speed", async () => {
  drawCover();
  main();
  await vi.advanceTimersByTimeAsync(100);
  getAudioData.mockImplementation(async () => {
    const song = Spicetify.Player.data.item.uri;
    const delay = song === "fast" ? 1000 : 10;
    await new Promise((resolve) => setTimeout(resolve, delay));
    return { track: { tempo: songs[song] } };
  });
  skipTo("fast");
  skipTo("pedro");
  await vi.advanceTimersByTimeAsync(2000);
  expect(raccoon().playbackRate).toBe(1);
});

test("the link that Spotify drew in the cover stays", async () => {
  drawCover();
  const link = document.querySelector("a")!;
  main();
  await vi.advanceTimersByTimeAsync(100);
  expect(raccoon().isConnected).toBe(true);
  expect(link.isConnected).toBe(true);
});

test("a cover that comes late gets the raccoon", async () => {
  main();
  await vi.advanceTimersByTimeAsync(60_000);
  drawCover();
  await vi.advanceTimersByTimeAsync(100);
  expect(raccoon().playbackRate).toBe(0.5);
  expect(raccoon().play).toHaveBeenCalled();
});

test("a cover that is drawn again gets the same raccoon back", async () => {
  drawCover();
  main();
  await vi.advanceTimersByTimeAsync(100);
  const before = raccoon();
  vi.mocked(before.play).mockClear();
  drawCover();
  await vi.advanceTimersByTimeAsync(100);
  expect(raccoon()).toBe(before);
  expect(before.play).toHaveBeenCalledTimes(1);
  expect(getAudioData).toHaveBeenCalledTimes(1);
});

test("a pause while the video still loads gives no error, a broken video does", async () => {
  const logged = vi.spyOn(console, "error").mockImplementation(() => {});
  drawCover();
  main();
  await vi.advanceTimersByTimeAsync(100);
  vi.mocked(raccoon().play).mockRejectedValue(
    new DOMException("interrupted by pause()", "AbortError")
  );
  setPaused(false);
  await vi.advanceTimersByTimeAsync(100);
  expect(logged).not.toHaveBeenCalled();

  vi.mocked(raccoon().play).mockRejectedValue(
    new DOMException("no supported source", "NotSupportedError")
  );
  setPaused(false);
  await vi.advanceTimersByTimeAsync(100);
  expect(logged).toHaveBeenCalledTimes(1);
});

test("the raccoon has a name for screen readers", async () => {
  drawCover();
  main();
  await vi.advanceTimersByTimeAsync(100);
  expect(raccoon().getAttribute("aria-label")).toBe("Dancing raccoon");
});

test("the first song gets its speed when the player is not ready yet", async () => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  const isPlaying = Spicetify.Player.isPlaying;
  Spicetify.Player.isPlaying = () => {
    throw new TypeError("the player has no data yet");
  };
  getAudioData.mockRejectedValueOnce("the player has no data yet");
  drawCover();
  expect(main).toThrow();
  Spicetify.Player.isPlaying = isPlaying;
  await vi.advanceTimersByTimeAsync(300);
  expect(raccoon().playbackRate).toBe(0.5);
  expect(raccoon().play).toHaveBeenCalledTimes(1);
});
