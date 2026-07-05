import {loadFont as loadInter} from '@remotion/google-fonts/Inter';

// Only pull the weights this starter actually uses, to keep font loading fast.
const {fontFamily} = loadInter('normal', {
	weights: ['400', '700'],
	subsets: ['latin'],
});

/**
 * Loads the shared Google Font once and exposes its CSS font-family name.
 * Swap `Inter` for any font supported by @remotion/google-fonts — see
 * https://www.remotion.dev/fonts for the full list.
 */
export {fontFamily};
