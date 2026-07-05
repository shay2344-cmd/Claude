import {Composition} from 'remotion';
import {VIDEO_WIDTH, VIDEO_HEIGHT, VIDEO_FPS, DURATION_IN_FRAMES} from './config';
import {TitleCard, titleCardSchema} from './compositions/TitleCard';
import {LowerThird, lowerThirdSchema} from './compositions/LowerThird';
import {KineticText, kineticTextSchema} from './compositions/KineticText';
import {
	TransparentOverlay,
	transparentOverlaySchema,
} from './compositions/TransparentOverlay';

export const RemotionRoot: React.FC = () => {
	return (
		<>
			<Composition
				id="TitleCard"
				component={TitleCard}
				durationInFrames={DURATION_IN_FRAMES}
				fps={VIDEO_FPS}
				width={VIDEO_WIDTH}
				height={VIDEO_HEIGHT}
				schema={titleCardSchema}
				defaultProps={{
					title: 'Your Title Here',
					subtitle: 'A short supporting line',
					backgroundColor: '#111318',
					textColor: '#ffffff',
				}}
			/>
			<Composition
				id="LowerThird"
				component={LowerThird}
				durationInFrames={DURATION_IN_FRAMES}
				fps={VIDEO_FPS}
				width={VIDEO_WIDTH}
				height={VIDEO_HEIGHT}
				schema={lowerThirdSchema}
				defaultProps={{
					name: 'Jane Doe',
					role: 'Product Designer',
					accentColor: '#6ee7ff',
					textColor: '#ffffff',
				}}
			/>
			<Composition
				id="KineticText"
				component={KineticText}
				durationInFrames={DURATION_IN_FRAMES}
				fps={VIDEO_FPS}
				width={VIDEO_WIDTH}
				height={VIDEO_HEIGHT}
				schema={kineticTextSchema}
				defaultProps={{
					text: 'Make something people want',
					backgroundColor: '#111318',
					textColor: '#ffffff',
				}}
			/>
			{/*
			 * Transparent overlay: no `backgroundColor` prop and no opaque fill in
			 * the component itself, so the alpha channel stays intact on render.
			 */}
			<Composition
				id="TransparentOverlay"
				component={TransparentOverlay}
				durationInFrames={DURATION_IN_FRAMES}
				fps={VIDEO_FPS}
				width={VIDEO_WIDTH}
				height={VIDEO_HEIGHT}
				schema={transparentOverlaySchema}
				defaultProps={{
					label: 'LIVE',
					accentColor: '#ff5a5f',
					textColor: '#ffffff',
				}}
			/>
		</>
	);
};
