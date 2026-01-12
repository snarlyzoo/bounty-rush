export interface TiltCharacterInstance extends Model {
	Head: BasePart & {
		Neck: Motor6D;
	};
	LeftUpperArm: BasePart & {
		LeftShoulder: Motor6D;
	};
	RightUpperArm: BasePart & {
		RightShoulder: Motor6D;
	};
	UpperTorso: BasePart & {
		ToolJoint?: Motor6D;
	};
}

export interface MovementCharacterInstance extends Model {
	HumanoidRootPart: BasePart & {
		GroundSensor: ControllerPartSensor;
		WallSensor: ControllerPartSensor;
	};
	Humanoid: Humanoid;
	CollisionPart: CollisionPart;
	ControllerManager: ControllerManager & {
		AirController: AirController;
		GroundController: GroundController;
	};
}

export interface CollisionPart extends BasePart {
	Weld: Weld;
}

export interface WeaponCharacterInstance extends Model {
	HumanoidRootPart: BasePart;
	Humanoid: Humanoid & {
		Animator: Animator;
	};
	UpperTorso: BasePart & {
		ToolJoint: Motor6D;
	};
}

export interface ViewmodelInstance extends Model {
	Humanoid: Humanoid & {
		Animator: Animator;
	};
	Torso: BasePart;
}
