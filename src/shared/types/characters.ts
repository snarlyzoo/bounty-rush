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
