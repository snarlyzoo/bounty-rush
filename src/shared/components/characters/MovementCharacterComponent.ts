import { Component } from "@flamework/components";
import { OnStart } from "@flamework/core";
import { RunService, TweenService, Workspace } from "@rbxts/services";
import { MovementStateMachine } from "shared/classes/movement";
import DisposableComponent from "shared/components/DisposableComponent";
import {
	AirControl,
	Crouching,
	Detection,
	Jumping,
	MovementColliderConfig,
	Sliding,
	Speeds,
	WallRunning,
} from "shared/constants/movement";
import { OnSimulation } from "shared/modding";
import { MovementCharacterInstance } from "shared/types/characters";
import { MovementStateType, WallDirection } from "shared/types/movement";

@Component()
class MovementCharacterComponent
	extends DisposableComponent<{}, MovementCharacterInstance>
	implements OnStart, OnSimulation
{
	private readonly IS_CLIENT = RunService.IsClient();

	private mass = 0;

	private stateMachine: MovementStateMachine | undefined;

	private raycastParams = new RaycastParams();

	private cameraTiltZ = new Instance("NumberValue");

	private toSprint = false;
	private toCrouch = false;

	private lastJumpTick = 0;
	private lastSlideTick = 0;

	private maxTrackedVelocity = new Vector3();
	private lastVelocityTrackTick = 0;

	onStart() {
		this.mass = this.instance.HumanoidRootPart.GetMass();

		this.stateMachine = new MovementStateMachine({
			character: this.instance,
			rootPart: this.instance.HumanoidRootPart,
			humanoid: this.instance.Humanoid,

			controllerManager: this.instance.ControllerManager,
			airController: this.instance.ControllerManager.AirController,
			groundController: this.instance.ControllerManager.GroundController,

			groundSensor: this.instance.HumanoidRootPart.GroundSensor,
			wallSensor: this.instance.HumanoidRootPart.WallSensor,

			mass: this.mass,

			applyAirControlImpulse: (moveDirection) => this.applyAirControlImpulse(moveDirection),

			performGroundCheck: () => this.performGroundCheck(),
			performCeilingCheck: (distance) => this.performCeilingCheck(distance),
			performWallCheck: (wallDirection) => this.performWallCheck(wallDirection),

			configCollisionPartForState: (stateType, isCrouchFallLand) =>
				this.configCollisionPartForState(stateType, isCrouchFallLand),
			tiltCameraForWallRun: (wallDirection) => this.tiltCameraForWallRun(wallDirection),

			updateLastJumpTick: () => {
				this.lastJumpTick = os.clock();
			},
			updateLastSlideTick: () => {
				this.lastSlideTick = os.clock();
			},

			isAtSpeed: (speed) => this.isAtSpeed(speed),
			isBelowSpeed: (speed) => this.isBelowSpeed(speed),

			hasCompletedJump: () => this.hasCompletedJump(),
			hasCompletedSlide: () => this.hasCompletedSlide(),
			isOnSteepSlope: () => this.isOnSteepSlope(),

			getMovementStateType: () => this.getMovementStateType(),

			getHorizontalVelocity: () => this.getHorizontalVelocity(),
			getMaxTrackedVelocity: () => this.maxTrackedVelocity,

			getWallDirection: (normal) => this.getWallDirection(normal),

			getToSprint: () => this.toSprint,
			getToCrouch: () => this.toCrouch,
		});

		this.raycastParams.FilterDescendantsInstances = [this.instance];
		this.raycastParams.FilterType = Enum.RaycastFilterType.Exclude;

		if (this.IS_CLIENT)
			this.stateMachine.StateChanged.Connect((stateType) => print(`MovementStateType changed to ${stateType}`));

		this.janitor.Add(() => this.stateMachine?.destroy());
	}

	onSimulation(deltaTime: number) {
		this.stateMachine?.update(deltaTime);

		const velocity = this.instance.HumanoidRootPart.AssemblyLinearVelocity;
		if (
			velocity.Magnitude > this.maxTrackedVelocity.Magnitude ||
			os.clock() - this.lastVelocityTrackTick > Detection.VELOCITY_TRACKING_TIME
		) {
			this.maxTrackedVelocity = velocity;
			this.lastVelocityTrackTick = os.clock();
		}
	}

	isOnSteepSlope(): boolean {
		return (
			this.instance.HumanoidRootPart.GroundSensor.HitNormal.Angle(Vector3.yAxis) >
			math.rad(Sliding.MAX_SLOPE_ANGLE)
		);
	}

	jump(): void {
		this.stateMachine?.changeState(MovementStateType.Jumping);
	}

	getMovementStateType(): MovementStateType {
		return this.stateMachine?.getMovementStateType() ?? MovementStateType.None;
	}

	getCameraTiltZ(): number {
		return this.cameraTiltZ.Value;
	}

	setFacingDirection(direction: Vector3): void {
		this.instance.ControllerManager.FacingDirection = new Vector3(direction.X, 0, direction.Z).Unit;
	}

	private applyAirControlImpulse(moveDirection: Vector3): void {
		if (moveDirection === Vector3.zero) return;

		let impulseDirection = moveDirection;
		const velocity = this.getHorizontalVelocity();
		if (velocity.Magnitude > 0) {
			const dot = moveDirection.Dot(velocity.Unit);
			if (dot > 0 && velocity.Magnitude >= AirControl.MAX_SPEED)
				impulseDirection = moveDirection.sub(velocity.Unit.mul(dot));
		}

		if (impulseDirection.Magnitude > 0)
			this.instance.HumanoidRootPart.ApplyImpulse(impulseDirection.mul(AirControl.IMPULSE * this.mass));
	}

	private performGroundCheck(): RaycastResult | undefined {
		const position = this.instance.MovementCollider.UpperSphere.GetPivot().Position;
		const radius = MovementColliderConfig.LowerSphere.SIZE.X / 2;
		const direction = this.instance.MovementCollider.LowerSphere.GetPivot()
			.Position.sub(position)
			.add(Vector3.yAxis.mul(-Detection.GROUND_SEARCH_DISTANCE));
		const raycastResult = Workspace.Spherecast(position, radius, direction, this.raycastParams);
		if (raycastResult) {
			this.instance.HumanoidRootPart.GroundSensor.HitFrame = new CFrame(raycastResult.Position);
			this.instance.HumanoidRootPart.GroundSensor.HitNormal = raycastResult.Normal;
			this.instance.HumanoidRootPart.GroundSensor.SensedPart = raycastResult.Instance;
		} else {
			this.instance.HumanoidRootPart.GroundSensor.SensedPart = undefined;
		}

		return raycastResult;
	}

	private performCeilingCheck(distance: number = Detection.CEILING_SEARCH_DISTANCE): RaycastResult | undefined {
		const position = this.instance.MovementCollider.LowerSphere.GetPivot().Position;
		const radius = MovementColliderConfig.LowerSphere.SIZE.X / 2;
		const direction = this.instance.MovementCollider.UpperSphere.GetPivot()
			.Position.sub(position)
			.add(Vector3.yAxis.mul(distance));
		return Workspace.Spherecast(position, radius, direction, this.raycastParams);
	}

	private performWallCheck(wallDirection: WallDirection): RaycastResult | undefined {
		const rootCFrame = this.instance.GetPivot();

		const origin = rootCFrame.Position;
		const rayDir = rootCFrame.RightVector.mul(wallDirection === WallDirection.Left ? -1 : 1).mul(
			WallRunning.GROUND_OFFSET + Detection.WALL_SEARCH_DISTANCE,
		);
		const raycastResult = Workspace.Raycast(origin, rayDir, this.raycastParams);

		if (raycastResult && raycastResult.Normal.Dot(Vector3.yAxis) === 0) {
			this.instance.HumanoidRootPart.WallSensor.HitFrame = new CFrame(raycastResult.Position);
			this.instance.HumanoidRootPart.WallSensor.HitNormal = raycastResult.Normal;
			this.instance.HumanoidRootPart.WallSensor.SensedPart = raycastResult.Instance;

			return raycastResult;
		}

		return undefined;
	}

	private configCollisionPartForState(stateType?: MovementStateType, isCrouchFallLand = false): void {
		switch (stateType) {
			case MovementStateType.Crouched:
				if (isCrouchFallLand) {
					this.tweenColliderWeld(new CFrame());
				} else {
					this.instance.MovementCollider.Cylinder.Size = MovementColliderConfig.Cylinder.SIZE.sub(
						new Vector3(Crouching.OFFSET, 0, 0),
					);
					this.instance.MovementCollider.LowerSphere.CylinderWeld.C1 = new CFrame(Crouching.OFFSET / 2, 0, 0);
					this.instance.MovementCollider.LowerSphere.UpperSphereWeld.C1 = new CFrame(0, Crouching.OFFSET, 0);
					this.instance.MovementCollider.LowerSphere.ColliderWeld.C1 = new CFrame();
				}

				this.tweenCameraOffset(new Vector3(0, -Crouching.OFFSET, 0));
				break;
			case MovementStateType.CrouchFall:
				this.instance.MovementCollider.Cylinder.Size = MovementColliderConfig.Cylinder.SIZE.sub(
					new Vector3(Crouching.OFFSET, 0, 0),
				);
				this.instance.MovementCollider.LowerSphere.CylinderWeld.C1 = new CFrame(Crouching.OFFSET / 2, 0, 0);
				this.instance.MovementCollider.LowerSphere.UpperSphereWeld.C1 = new CFrame(0, Crouching.OFFSET, 0);
				this.instance.MovementCollider.LowerSphere.ColliderWeld.C1 = new CFrame(0, -Crouching.OFFSET, 0);

				this.tweenCameraOffset(new Vector3(0, Crouching.OFFSET, 0));

				break;
			case MovementStateType.Sliding:
				this.instance.MovementCollider.Cylinder.Size = MovementColliderConfig.Cylinder.SIZE.sub(
					new Vector3(Sliding.OFFSET, 0, 0),
				);
				this.instance.MovementCollider.LowerSphere.CylinderWeld.C1 = new CFrame(Sliding.OFFSET / 2, 0, 0);
				this.instance.MovementCollider.LowerSphere.UpperSphereWeld.C1 = new CFrame(0, Sliding.OFFSET, 0);
				if (isCrouchFallLand) {
					this.tweenColliderWeld(new CFrame());
				} else {
					this.instance.MovementCollider.LowerSphere.ColliderWeld.C1 = new CFrame();
				}

				this.tweenCameraOffset(new Vector3(0, -Sliding.OFFSET, 0));

				break;
			default:
				TweenService.Create(
					this.instance.MovementCollider.Cylinder,
					new TweenInfo(MovementColliderConfig.COLLIDER_TWEEN_TIME),
					{ Size: MovementColliderConfig.Cylinder.SIZE },
				).Play();
				TweenService.Create(
					this.instance.MovementCollider.LowerSphere.CylinderWeld,
					new TweenInfo(MovementColliderConfig.COLLIDER_TWEEN_TIME),
					{ C1: new CFrame() },
				).Play();
				TweenService.Create(
					this.instance.MovementCollider.LowerSphere.UpperSphereWeld,
					new TweenInfo(MovementColliderConfig.COLLIDER_TWEEN_TIME),
					{ C1: new CFrame() },
				).Play();
				this.tweenColliderWeld(new CFrame());

				this.tweenCameraOffset(Vector3.zero);

				break;
		}
	}

	private tweenColliderWeld(c1: CFrame): void {
		TweenService.Create(
			this.instance.MovementCollider.LowerSphere.ColliderWeld,
			new TweenInfo(MovementColliderConfig.COLLIDER_TWEEN_TIME),
			{ C1: c1 },
		).Play();
	}

	private tweenCameraOffset(offset: Vector3): void {
		TweenService.Create(this.instance.Humanoid, new TweenInfo(MovementColliderConfig.CAMERA_OFFSET_TWEEN_TIME), {
			CameraOffset: offset,
		}).Play();
	}

	private tiltCameraForWallRun(wallDirection?: WallDirection): void {
		let tiltAngle = 0;
		if (wallDirection === WallDirection.Left) {
			tiltAngle = -WallRunning.CAMERA_TILT_ANGLE;
		} else if (wallDirection === WallDirection.Right) {
			tiltAngle = WallRunning.CAMERA_TILT_ANGLE;
		}
		TweenService.Create(this.cameraTiltZ, new TweenInfo(MovementColliderConfig.CAMERA_OFFSET_TWEEN_TIME), {
			Value: tiltAngle,
		}).Play();
	}

	private isAtSpeed(speed: number): boolean {
		return this.getHorizontalVelocity().Magnitude >= speed - Speeds.TRANSITION_BUFFER;
	}

	private isBelowSpeed(speed: number): boolean {
		return this.getHorizontalVelocity().Magnitude < speed - Speeds.TRANSITION_BUFFER;
	}

	private hasCompletedJump(): boolean {
		return os.clock() - this.lastJumpTick >= Jumping.MIN_TIME;
	}

	private hasCompletedSlide(): boolean {
		return os.clock() - this.lastSlideTick >= Sliding.MIN_TIME;
	}

	private getWallDirection(normal: Vector3): WallDirection {
		return normal.Dot(this.instance.GetPivot().RightVector) > 0 ? WallDirection.Left : WallDirection.Right;
	}

	private getHorizontalVelocity(): Vector3 {
		const velocity = this.instance.HumanoidRootPart.AssemblyLinearVelocity;
		return new Vector3(velocity.X, 0, velocity.Z);
	}
}

export default MovementCharacterComponent;
