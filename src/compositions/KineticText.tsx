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

export const kineticTextSchema = z.object({
	text: z.string(),
	backgroundColor: zColor(),
	textColor: zColor(),
});

const STAGGER_FRAMES = 4;

export const KineticText: React.FC<z.infer<typeof kineticTextSchema>> = ({
	text,
	backgroundColor,
	textColor,
}) => {
	const frame = useCurrentFrame();
	const {fps, durationInFrames} = useVideoConfig();
	const words = text.split(' ');

	const exitStart = durationInFrames - fps * 0.6;
	const exit = interpolate(frame, [exitStart, durationInFrames - 1], [1, 0], {
		easing: Easing.inOut(Easing.ease),
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
	});

	return (
		<AbsoluteFill
			style={{
				backgroundColor,
				justifyContent: 'center',
				alignItems: 'center',
				fontFamily,
			}}
		>
			<div
				style={{
					width: '80%',
					display: 'flex',
					flexWrap: 'wrap',
					justifyContent: 'center',
					opacity: exit,
				}}
			>
				{words.map((word, i) => {
					const enter = spring({
						frame: frame - i * STAGGER_FRAMES,
						fps,
						config: {damping: 200},
					});
					const opacity = enter;
					const translateY = interpolate(enter, [0, 1], [24, 0]);
					const scale = interpolate(enter, [0, 1], [0.85, 1]);

					return (
						<span
							key={`${word}-${i}`}
							style={{
								fontSize: 84,
								fontWeight: 700,
								color: textColor,
								margin: '0 16px',
								opacity,
								display: 'inline-block',
								transform: `translateY(${translateY}px) scale(${scale})`,
							}}
						>
							{word}
						</span>
					);
				})}
			</div>
		</AbsoluteFill>
	);
};
