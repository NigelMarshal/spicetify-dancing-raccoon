const albumArtContainerQuery = ".main-nowPlayingWidget-coverArt";
const videoURL =
  "https://github.com/NigelMarshal/spicetify-dancing-raccoon/raw/main/src/video/pedro-raccoon.webm";

// The part of Spotify's audio data that this extension reads
type AudioData = { track?: { tempo?: number } };

// Fetch audio data from Spotify
async function getSpotifyAudioData(
  delayBetweenRetries = 200,
  retryAttempts = 5
): Promise<AudioData | null> {
  while (retryAttempts > 0) {
    try {
      return await Spicetify.getAudioData();
    } catch (error) {
      retryAttempts--;
      console.error("Failed to fetch audio data. Retrying...", error);
      await new Promise((resolve) => setTimeout(resolve, delayBetweenRetries));
    }
  }
  console.error("Data fetching failed after multiple attempts.");
  return null;
}

// Calculate playback rate for the video
async function calcPlaybackRate(trackData: AudioData | null) {
  const baseBPM = 151; // Base BPM for Jaxomy - Pedro
  if (trackData && trackData.track && trackData.track.tempo) {
    const actualBPM = trackData.track.tempo;
    console.info("Current track BPM:", actualBPM);
    const playbackRate = actualBPM / baseBPM;
    return playbackRate;
  } else {
    console.error(
      "Could not calculate playback rate. Using default playback rate."
    );
    return 1;
  }
}

// Put the raccoon on the album art, and again each time Spotify draws a new one
function setupVideoInjection() {
  const videoElement = createVideo();
  const { togglePlayPause, adjustPlaybackRate } =
    handleVideoPlayback(videoElement);
  let hasStarted = false;

  function placeVideo() {
    if (videoElement.isConnected) return;
    const albumArtContainer =
      document.querySelector<HTMLElement>(albumArtContainerQuery);
    if (!albumArtContainer) return;

    coverWithVideo(albumArtContainer, videoElement);
    // Spicetify sends no "songchange" for the song that is already loaded
    if (!hasStarted) adjustPlaybackRate();
    hasStarted = true;
    // The browser pauses a video that was taken off the page. Last, because it fails while the player is not ready
    togglePlayPause();
  }

  new MutationObserver(placeVideo).observe(document.body, {
    childList: true,
    subtree: true,
  });
  placeVideo();
}

function createVideo() {
  const videoElement = document.createElement("video");
  videoElement.id = "dancing-raccoon";
  videoElement.loop = true;
  videoElement.muted = true;
  videoElement.ariaLabel = "Dancing raccoon";
  // Clicks go through the raccoon to the link and button that Spotify drew under it
  videoElement.style.cssText =
    "position: absolute; top: 0; left: 0; z-index: 1; width: 100%; height: 85px; background-color: black; pointer-events: none;";
  videoElement.src = videoURL;

  // The first rule shows the keyboard focus of that link and button, which the raccoon would hide. The second keeps
  // the button that older Spotify versions draw on the album art (it makes the art large) above the raccoon
  const style = document.createElement("style");
  style.textContent = `${albumArtContainerQuery}:has(:focus-visible) #dancing-raccoon { outline: 2px solid white; outline-offset: -2px; }
.main-coverSlotCollapsed-expandButton { z-index: 2; }`;
  document.head.append(style);

  return videoElement;
}

// Lay the video over the album art. Spotify's React owns what is under it, so that stays
function coverWithVideo(container: HTMLElement, videoElement: HTMLVideoElement) {
  container.style.width = "100px";
  container.style.height = "80px";
  if (getComputedStyle(container).position === "static") {
    container.style.position = "relative";
  }
  // Hide album art that is larger than the video, which is 5px higher than its container
  container.style.clipPath = "inset(0 0 -5px)";
  container.append(videoElement);
}

// Handle playback based on player state
function handleVideoPlayback(videoElement: HTMLVideoElement) {
  function togglePlayPause() {
    if (!videoElement.isConnected || !Spicetify.Player.isPlaying()) {
      videoElement.pause();
      return;
    }
    videoElement.play().catch((error) => {
      // A pause while the video still loads ends play() with an AbortError
      if (error.name !== "AbortError") {
        console.error("The raccoon video does not play:", error);
      }
    });
  }

  // Handle playback rate adjustment
  let latestRequest = 0;
  async function adjustPlaybackRate() {
    const request = ++latestRequest;
    const audioData = await getSpotifyAudioData();
    if (request !== latestRequest) return; // the user skipped to another song
    videoElement.playbackRate = await calcPlaybackRate(audioData);
    togglePlayPause();
  }

  // Setup event listeners for play/pause and song changes
  Spicetify.Player.addEventListener("onplaypause", togglePlayPause);
  Spicetify.Player.addEventListener("songchange", adjustPlaybackRate);

  return { togglePlayPause, adjustPlaybackRate };
}

// Main function to execute when script is loaded
function main() {
  setupVideoInjection();
}

export default main;
