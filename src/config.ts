/**
 * Single source of truth for video dimensions and frame rate.
 * Change these to switch every composition to 4K / 60fps / a different aspect ratio.
 */
export const VIDEO_WIDTH = 1920;
export const VIDEO_HEIGHT = 1080;
export const VIDEO_FPS = 30;

// Handy durations expressed in frames, derived from VIDEO_FPS so they stay
// correct if you change the frame rate above.
export const SECOND = VIDEO_FPS;
export const DURATION_IN_FRAMES = 5 * SECOND;
