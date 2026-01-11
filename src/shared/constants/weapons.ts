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

export const ViewmodelConfig = {
	COLLISION_GROUP: "Viewmodel",
	ARM_SIZE: new Vector3(0.5, 2, 0.5),
	VALID_DESCENDANTS: {
		["Body Colors"]: true,
		["Shirt"]: true,
		["Humanoid"]: true,
		["HumanoidRootPart"]: true,
		["Left Arm"]: true,
		["Right Arm"]: true,
		["Torso"]: true,
		["Left Shoulder"]: true,
		["Right Shoulder"]: true,
		["RootJoint"]: true,
	} as const,
	CAMERA_OFFSET_Y: -1.5,
} as const;

export const ViewmodelSprings = {
	MAX_MOVE_ANGLE: math.rad(1),
	MAX_SWAY_ANGLE: math.rad(5),
	CAMERA_SWAY_FACTOR: 0.25,
} as const;
