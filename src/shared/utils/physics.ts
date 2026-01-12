export const calculateDistanceToSegment = (point: Vector3, segmentStart: Vector3, segmentEnd: Vector3): number => {
	const segment = segmentEnd.sub(segmentStart);
	const pointToStart = point.sub(segmentStart);

	const segmentLengthSquared = segment.Dot(segment);
	if (segmentLengthSquared === 0) return segmentStart.sub(point).Magnitude;

	const t = math.clamp(pointToStart.Dot(segment) / segmentLengthSquared, 0, 1);
	return segmentStart.add(segment.mul(t)).sub(point).Magnitude;
};

export const calculatePosition = (
	position: Vector3,
	velocity: Vector3,
	acceleration: Vector3,
	deltaTime: number,
): Vector3 => {
	return position.add(velocity.mul(deltaTime)).add(acceleration.mul(0.5 * deltaTime * deltaTime));
};

export const calculateVelocity = (velocity: Vector3, acceleration: Vector3, deltaTime: number): Vector3 => {
	return velocity.add(acceleration.mul(deltaTime));
};
