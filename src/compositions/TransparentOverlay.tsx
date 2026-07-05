import {z} from 'zod';
import {zColor} from '@remotion/zod-types';
import {
	AbsoluteFill,
	Easing,
	interpolate,
	spring,
	useCurrentFrame,
	useVideoConfig,
} from 'remotion';
import {fontFamily} from '../font';

export const transparentOverlaySchema = z.object({
	label: z.string(),
	accentColor: zColor(),
	textColor: zColor(),
});

// Renders on a transparent background — export with the ProRes 4444 command
// in the README to keep the alpha channel for compositing in your editor.
export const TransparentOverlay: React.FC<z.infer<typeof transparentOverlaySchema>> = ({
	label,
	accentColor,
	textColor,
}) => {
	const frame = useCurrentFrame();
	const {fps, durationInFrames} = useVideoConfig();

	const exitStart = durationInFrames - fps * 0.5;

	const enter = spring({frame, fps, config: {damping: 200}});
	const exit = interpolate(frame, [exitStart, durationInFrames - 1], [0, 1], {
		easing: Easing.in(Easing.ease),
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
	});

	const scale = interpolate(enter, [0, 1], [0.6, 1]) * interpolate(exit, [0, 1], [1, 0.6]);
	const opacity = Math.min(enter, 1 - exit);

	return (
		<AbsoluteFill>
			{/*
			 * To pair this with a sound effect on entrance, add inside a <Sequence>:
			 *
			 *   import {Audio, Sequence, staticFile} from 'remotion';
			 *   <Sequence from={0}>
			 *     <Audio src={staticFile('pop.mp3')} />
			 *   </Sequence>
			 *
			 * Trim any leading silence from the file first so the sound lands on frame 0.
			 */}
			<div
				style={{
					position: 'absolute',
					right: '6%',
					bottom: '10%',
					opacity,
					transform: `scale(${scale})`,
					display: 'flex',
					alignItems: 'center',
					backgroundColor: accentColor,
					padding: '18px 28px',
					borderRadius: 999,
				}}
			>
				<span style={{fontFamily, fontSize: 32, fontWeight: 700, color: textColor}}>
					{label}
				</span>
			</div>
		</AbsoluteFill>
	);
};
