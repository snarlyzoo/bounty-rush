export enum MovementStateType {
	Crouched = "Crouched",
	CrouchFall = "CrouchFall",
	Freefall = "Freefall",
	Jumping = "Jumping",
	Landed = "Landed",
	None = "None",
	Running = "Running",
	Sliding = "Sliding",
	Walking = "Walking",
	WallRunning = "WallRunning",
}

export enum WallDirection {
	Left = "Left",
	Right = "Right",
}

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

export interface MovementStateContext {
	readonly character: Model;
	readonly rootPart: BasePart;
	readonly humanoid: Humanoid;

	readonly controllerManager: ControllerManager;
	readonly airController: AirController;
	readonly groundController: GroundController;

	readonly groundSensor: ControllerPartSensor;
	readonly wallSensor: ControllerPartSensor;

	readonly mass: number;

	applyAirControlImpulse: (direction: Vector3) => void;

	performGroundCheck: () => RaycastResult | undefined;
	performCeilingCheck: (distance?: number) => RaycastResult | undefined;
	performWallCheck: (direction: WallDirection) => RaycastResult | undefined;

	configCollisionPartForState: (stateType?: MovementStateType, isCrouchFallLand?: boolean) => void;
	tiltCameraForWallRun: (direction?: WallDirection) => void;

	isAtSpeed: (speed: number) => boolean;
	isBelowSpeed: (speed: number) => boolean;

	hasCompletedJump: () => boolean;
	isOnSteepSlope: () => boolean;

	getWallSide: (normal: Vector3) => WallDirection;

	getHorizontalVelocity: () => Vector3;

	getMovementStateType: () => MovementStateType;

	getToSprint: () => boolean;
	getToCrouch: () => boolean;

	setLastJumpTick: (value: number) => void;
}
