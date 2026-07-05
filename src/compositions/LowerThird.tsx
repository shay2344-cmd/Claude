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

export const lowerThirdSchema = z.object({
	name: z.string(),
	role: z.string(),
	accentColor: zColor(),
	textColor: zColor(),
});

export const LowerThird: React.FC<z.infer<typeof lowerThirdSchema>> = ({
	name,
	role,
	accentColor,
	textColor,
}) => {
	const frame = useCurrentFrame();
	const {fps, durationInFrames} = useVideoConfig();

	const exitStart = durationInFrames - fps * 0.5;

	const enter = spring({frame, fps, config: {damping: 200, mass: 0.7}});
	const exit = interpolate(frame, [exitStart, durationInFrames - 1], [0, 1], {
		easing: Easing.in(Easing.ease),
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
	});

	// Slides in from the left and slides back out the same way, never cutting.
	const x = interpolate(enter, [0, 1], [-60, 0]) + interpolate(exit, [0, 1], [0, -60]);
	const opacity = Math.min(enter, 1 - exit);

	return (
		<AbsoluteFill style={{fontFamily}}>
			<div
				style={{
					position: 'absolute',
					left: '6%',
					bottom: '12%',
					opacity,
					transform: `translateX(${x}px)`,
					display: 'flex',
					alignItems: 'stretch',
				}}
			>
				<div style={{width: 8, backgroundColor: accentColor, borderRadius: 4}} />
				<div
					style={{
						backgroundColor: 'rgba(0,0,0,0.55)',
						padding: '20px 32px',
						marginLeft: 12,
						borderRadius: 8,
					}}
				>
					<div style={{fontSize: 40, fontWeight: 700, color: textColor}}>{name}</div>
					<div style={{fontSize: 24, fontWeight: 400, color: accentColor, marginTop: 4}}>
						{role}
					</div>
				</div>
			</div>
		</AbsoluteFill>
	);
};
