import {Config} from '@remotion/cli/config';

// Renders as H.264 MP4 by default. Override per-render with --codec=prores etc.
Config.setVideoImageFormat('jpeg');
Config.setOverwriteOutput(true);

if (process.env.REMOTION_BROWSER_EXECUTABLE) {
	Config.setBrowserExecutable(process.env.REMOTION_BROWSER_EXECUTABLE);
}
