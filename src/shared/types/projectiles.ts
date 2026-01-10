export type Projectile = {
	origin: Vector3;
	position: Vector3;
	velocity: Vector3;
	acceleration: Vector3;

	raycastParams: RaycastParams;

	lifetime: number;
	startTick: number;
	lastTick: number;

	pvInstance?: PVInstance;
	barrelOrigin?: Vector3;
	converged?: boolean;

	onImpact?: BindableEvent<(raycastResult: RaycastResult) => void>;
};

export type ProjectileModifier = {
	speed: number;
	acceleration: Vector3;

	lifetime: number;

	pvInstance?: PVInstance;
	barrelOrigin?: Vector3;

	onImpact?: BindableEvent<(raycastResult: RaycastResult) => void>;
};

export type ProjectileRecord = {
	origin: Vector3;
	velocity: Vector3;
	acceleration: Vector3;

	lifetime: number;
};
