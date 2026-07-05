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

export const titleCardSchema = z.object({
	title: z.string(),
	subtitle: z.string(),
	backgroundColor: zColor(),
	textColor: zColor(),
});

export const TitleCard: React.FC<z.infer<typeof titleCardSchema>> = ({
	title,
	subtitle,
	backgroundColor,
	textColor,
}) => {
	const frame = useCurrentFrame();
	const {fps, durationInFrames} = useVideoConfig();

	// Exit window: the last half-second of the composition.
	const exitStart = durationInFrames - fps * 0.5;

	const enter = spring({frame, fps, config: {damping: 200}});
	const exit = interpolate(frame, [exitStart, durationInFrames - 1], [1, 0], {
		easing: Easing.inOut(Easing.ease),
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
	});

	const opacity = Math.min(enter, exit);
	const translateY = interpolate(enter, [0, 1], [30, 0]) - interpolate(exit, [0, 1], [-10, 0]);

	// Subtitle lags slightly behind the title for a simple staggered feel.
	const subtitleEnter = spring({frame: frame - 6, fps, config: {damping: 200}});
	const subtitleOpacity = Math.min(subtitleEnter, exit);

	return (
		<AbsoluteFill
			style={{
				backgroundColor,
				justifyContent: 'center',
				alignItems: 'center',
				fontFamily,
			}}
		>
			{/* Title-safe area: keep content within ~10% padding from every edge. */}
			<div
				style={{
					width: '80%',
					textAlign: 'center',
					opacity,
					transform: `translateY(${translateY}px)`,
				}}
			>
				<h1
					style={{
						fontSize: 96,
						fontWeight: 700,
						color: textColor,
						margin: 0,
						letterSpacing: -1,
					}}
				>
					{title}
				</h1>
				<h2
					style={{
						fontSize: 36,
						fontWeight: 400,
						color: textColor,
						opacity: subtitleOpacity * 0.8,
						marginTop: 24,
					}}
				>
					{subtitle}
				</h2>
			</div>
		</AbsoluteFill>
	);
};
