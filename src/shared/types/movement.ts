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

	applyAirControlImpulse: (moveDirection: Vector3) => void;

	performGroundCheck: () => RaycastResult | undefined;
	performCeilingCheck: (distance?: number) => RaycastResult | undefined;
	performWallCheck: (wallDirection: WallDirection) => RaycastResult | undefined;

	configCollisionPartForState: (stateType?: MovementStateType, isCrouchFallLand?: boolean) => void;
	tiltCameraForWallRun: (wallDirection?: WallDirection) => void;

	updateLastJumpTick: () => void;
	updateLastSlideTick: () => void;

	isAtSpeed: (speed: number) => boolean;
	isBelowSpeed: (speed: number) => boolean;

	hasCompletedJump: () => boolean;
	hasCompletedSlide: () => boolean;
	isOnSteepSlope: () => boolean;

	getMovementStateType: () => MovementStateType;

	getHorizontalVelocity: () => Vector3;
	getMaxTrackedVelocity: () => Vector3;

	getWallDirection: (normal: Vector3) => WallDirection;

	getToSprint: () => boolean;
	getToCrouch: () => boolean;
}

export interface MovementColliderInstance extends Model {
	Cylinder: BasePart;
	LowerSphere: BasePart & {
		ColliderWeld: Weld;
		CylinderWeld: Weld;
		UpperSphereWeld: Weld;
	};
	UpperSphere: BasePart;
}
