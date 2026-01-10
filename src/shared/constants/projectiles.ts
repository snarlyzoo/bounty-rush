import { Workspace } from "@rbxts/services";

export const Config = {
	THREAD_COUNT: 8,
	MAX_SIMULATION_TIME_FACTOR: 0.5,
	COVERGENCE_DISTANCE: 100,
} as const;

export const DEFAULT_PROJECTILE_MODIFIER = {
	speed: 100,
	acceleration: new Vector3(0, -Workspace.Gravity, 0),
	lifetime: 10,
} as const;
