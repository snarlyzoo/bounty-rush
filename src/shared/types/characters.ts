import { MovementColliderInstance } from "./movement";

export interface R6CharacterInstance extends Model {
	Humanoid: Humanoid & {
		Animator: Animator;
	};
	Head: BasePart;
	HumanoidRootPart: BasePart & {
		RootJoint: Motor6D;
	};
	["Left Arm"]: BasePart;
	["Left Leg"]: BasePart;
	["Right Arm"]: BasePart;
	["Right Leg"]: BasePart;
	Torso: BasePart & {
		["Left Hip"]: Motor6D;
		["Left Shoulder"]: Motor6D;
		Neck: Motor6D;
		["Right Hip"]: Motor6D;
		["Right Shoulder"]: Motor6D;
	};
}

export interface MovementCharacterInstance extends R6CharacterInstance {
	HumanoidRootPart: BasePart & {
		RootJoint: Motor6D;
		GroundSensor: ControllerPartSensor;
		WallSensor: ControllerPartSensor;
	};
	ControllerManager: ControllerManager & {
		AirController: AirController;
		GroundController: GroundController;
	};
	MovementCollider: MovementColliderInstance;
}

export interface WeaponCharacterInstance extends R6CharacterInstance {
	Torso: BasePart & {
		["Left Hip"]: Motor6D;
		["Left Shoulder"]: Motor6D;
		Neck: Motor6D;
		["Right Hip"]: Motor6D;
		["Right Shoulder"]: Motor6D;
		ToolJoint: Motor6D;
	};
}

export interface ViewmodelInstance extends Model {
	Humanoid: Humanoid & {
		Animator: Animator;
	};
	HumanoidRootPart: BasePart & {
		RootJoint: Motor6D;
	};
	["Left Arm"]: BasePart;
	["Right Arm"]: BasePart;
	Torso: BasePart & {
		["Left Shoulder"]: Motor6D;
		["Right Shoulder"]: Motor6D;
	};
}
