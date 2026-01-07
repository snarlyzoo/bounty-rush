export const Viewmodels = {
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
};
