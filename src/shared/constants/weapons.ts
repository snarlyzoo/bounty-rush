export const WeaponVFXConfig = {
	Pool: {
		INITIAL_SIZE: 20,
		MAX_SIZE: 100,
		GROWTH_FACTOR: 1.5,
		SHRINK_THRESHOLD: 0.25,
		SHRINK_PEAK_BUFFER: 0.2,
		SHRINK_INTERVAL: 10,
	},
} as const;
