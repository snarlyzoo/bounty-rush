export const HITBOX_COLLISION_GROUP = "Hitbox";

export const TiltCharacters = {
	R6_JOINT_CFRAMES: {
		Neck: new CFrame(0, 1, 0),
		["Left Shoulder"]: new CFrame(-1, 0.5, 0).mul(CFrame.Angles(0, math.rad(-90), 0)),
		["Right Shoulder"]: new CFrame(1, 0.5, 0).mul(CFrame.Angles(0, math.rad(90), 0)),
	} as const,
	MAX_RENDER_DISTANCE: 500,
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
