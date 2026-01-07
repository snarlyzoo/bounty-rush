import { Component } from "@flamework/components";
import { OnPhysics, OnRender, OnStart, OnTick } from "@flamework/core";
import Gizmos from "@rbxts/gizmos";
import { TweenService, Workspace } from "@rbxts/services";
import MovementStateMachine from "client/classes/movement/MovementStateMachine";
import CameraController from "client/controllers/CameraController";
import { Events } from "client/network";
import DisposableComponent from "shared/components/DisposableComponent";
import {
	AirControl,
	Crouching,
	Detection,
	Jumping,
	Sliding,
	Speeds,
	TiltCharacters,
	WallRunning,
} from "shared/constants/movement";
import { MovementStateType, WallDirection, MovementCharacterInstance } from "shared/types/movement";
import TiltCharacterComponent from "./TiltCharacterComponent";

@Component()
class MovementCharacterComponent
	extends DisposableComponent<{}, MovementCharacterInstance>
	implements OnStart, OnPhysics, OnRender, OnTick
{
	constructor(private cameraController: CameraController, private tiltCharacter: TiltCharacterComponent) {
		super();
	}

	private mass = 0;

	private stateMachine: MovementStateMachine | undefined;

	private toSprint = false;
	private toCrouch = false;

	private raycastParams = new RaycastParams();

	private tiltAccumulator = 0;
	private prevTiltAngle = 0;

	private collisionPartC1Tween: Tween | undefined;
	private collisionPartSizeTween: Tween | undefined;

	private cameraTiltZ = new Instance("NumberValue");

	private lastJumpTick = 0;

	onStart(): void {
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

			applyAirControlImpulse: (direction) => this.applyAirControlImpulse(direction),

			performGroundCheck: () => this.performGroundCheck(),
			performCeilingCheck: (distance) => this.performCeilingCheck(distance),
			performWallCheck: (direction) => this.performWallCheck(direction),

			configCollisionPartForState: (stateType, isCrouchFallLand) =>
				this.configCollisionPartForState(stateType, isCrouchFallLand),
			tiltCameraForWallRun: (direction) => this.tiltCameraForWallRun(direction),

			isAtSpeed: (speed) => this.isAtSpeed(speed),
			isBelowSpeed: (speed) => this.isBelowSpeed(speed),

			hasCompletedJump: () => this.hasCompletedJump(),
			isOnSteepSlope: () => this.isOnSteepSlope(),

			getWallSide: (normal) => this.getWallSide(normal),

			getHorizontalVelocity: () => this.getHorizontalVelocity(),

			getMovementStateType: () => this.getMovementStateType(),

			getToSprint: () => this.getToSprint(),
			getToCrouch: () => this.getToCrouch(),

			setLastJumpTick: (value) => (this.lastJumpTick = value),
		});

		this.raycastParams.FilterDescendantsInstances = [this.instance];
		this.raycastParams.FilterType = Enum.RaycastFilterType.Exclude;

		this.janitor.Add(() => this.stateMachine?.destroy());
	}

	onPhysics(dt: number): void {
		const lookVector = this.cameraController.camera.CFrame.LookVector;
		this.instance.ControllerManager.FacingDirection = new Vector3(lookVector.X, 0, lookVector.Z).Unit;

		this.stateMachine?.update(dt);

		//this.instance.CollisionPart.Transparency = Gizmos.enabled ? 0.5 : 1;
		Gizmos.log(
			tostring(math.round(this.instance.HumanoidRootPart.AssemblyLinearVelocity.Magnitude * 100) / 100) +
				" studs/s",
		);
	}

	onRender(dt: number): void {
		this.cameraController.camera.CFrame = this.cameraController.camera.CFrame.mul(
			CFrame.Angles(0, 0, math.rad(this.cameraTiltZ.Value)),
		);
	}

	onTick(dt: number): void {
		while (this.tiltAccumulator >= TiltCharacters.UPDATE_SEND_RATE) {
			this.updateTilt();
			this.tiltAccumulator -= TiltCharacters.UPDATE_SEND_RATE;
		}
		this.tiltAccumulator += dt;
	}

	handleJumpRequest(): void {
		this.stateMachine?.changeState(MovementStateType.Jumping);
	}

	handleSprintAction(toSprint: boolean) {
		this.toSprint = toSprint;
	}

	handleCrouchAction(toCrouch: boolean) {
		this.toCrouch = toCrouch;
		if (toCrouch) this.stateMachine?.changeState(MovementStateType.Crouched);
	}

	isOnSteepSlope(): boolean {
		return (
			this.instance.HumanoidRootPart.GroundSensor.HitNormal.Angle(Vector3.yAxis) >
			math.rad(Sliding.MAX_SLOPE_ANGLE)
		);
	}

	getMovementStateType(): MovementStateType {
		return this.stateMachine?.getMovementStateType() ?? MovementStateType.None;
	}

	getToSprint(): boolean {
		return this.toSprint;
	}

	getToCrouch(): boolean {
		return this.toCrouch;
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
		const cframe = this.instance.CollisionPart.GetPivot();
		const size = this.instance.CollisionPart.Size;
		const direction = Vector3.yAxis.mul(
			-(
				this.instance.Humanoid.HipHeight -
				this.instance.CollisionPart.Weld.C0.Y +
				Detection.GROUND_SEARCH_DISTANCE
			),
		);
		const raycastResult = Workspace.Blockcast(cframe, size, direction, this.raycastParams);
		if (raycastResult) {
			this.instance.HumanoidRootPart.GroundSensor.HitFrame = new CFrame(raycastResult.Position);
			this.instance.HumanoidRootPart.GroundSensor.HitNormal = raycastResult.Normal;
			this.instance.HumanoidRootPart.GroundSensor.SensedPart = raycastResult.Instance;
		}

		//Gizmos.drawBlockcast(cframe, size, direction, raycastResult);

		return raycastResult;
	}

	private performCeilingCheck(distance = Detection.CEILING_SEARCH_DISTANCE): RaycastResult | undefined {
		const cframe = this.instance.CollisionPart.GetPivot();
		const size = this.instance.CollisionPart.Size;
		const direction = Vector3.yAxis.mul(distance);
		const raycastResult = Workspace.Blockcast(cframe, size, direction, this.raycastParams);

		//Gizmos.drawBlockcast(cframe, size, direction, raycastResult);

		return raycastResult;
	}

	private performWallCheck(direction: WallDirection): RaycastResult | undefined {
		const rootCFrame = this.instance.GetPivot();

		const origin = rootCFrame.Position;
		const rayDir = rootCFrame.RightVector.mul(direction === WallDirection.Left ? -1 : 1).mul(
			WallRunning.GROUND_OFFSET + Detection.WALL_SEARCH_DISTANCE,
		);
		const raycastResult = Workspace.Raycast(origin, rayDir, this.raycastParams);

		if (raycastResult && raycastResult.Normal.Dot(Vector3.yAxis) === 0) {
			this.instance.HumanoidRootPart.WallSensor.HitFrame = new CFrame(raycastResult.Position);
			this.instance.HumanoidRootPart.WallSensor.HitNormal = raycastResult.Normal;
			this.instance.HumanoidRootPart.WallSensor.SensedPart = raycastResult.Instance;

			return raycastResult;
		}

		//Gizmos.drawRaycast(origin, rayDir, raycastResult);

		return undefined;
	}

	private configCollisionPartForState(stateType?: MovementStateType, isCrouchFallLand = false): void {
		if (this.collisionPartC1Tween) {
			this.collisionPartC1Tween.Cancel();
			this.collisionPartC1Tween = undefined;
		}
		if (this.collisionPartSizeTween) {
			this.collisionPartSizeTween.Cancel();
			this.collisionPartSizeTween = undefined;
		}

		switch (stateType) {
			case MovementStateType.Crouched: {
				this.instance.CollisionPart.Size = Detection.COLLISION_PART_SIZE.sub(
					new Vector3(0, Crouching.OFFSET, 0),
				);

				const c1 = new CFrame(0, -(Crouching.OFFSET / 2), 0);
				if (isCrouchFallLand) {
					this.tweenCollisionPartC1(c1);
				} else {
					this.instance.CollisionPart.Weld.C1 = c1;
				}

				this.tweenCameraOffset(new Vector3(0, -Crouching.OFFSET, 0));

				break;
			}
			case MovementStateType.CrouchFall: {
				this.instance.CollisionPart.Size = Detection.COLLISION_PART_SIZE.sub(
					new Vector3(0, Crouching.OFFSET, 0),
				);
				this.instance.CollisionPart.Weld.C1 = new CFrame(0, Crouching.OFFSET / 2, 0);

				this.tweenCameraOffset(new Vector3(0, Crouching.OFFSET, 0));

				break;
			}
			case MovementStateType.Sliding: {
				this.instance.CollisionPart.Size = Detection.COLLISION_PART_SIZE.sub(new Vector3(0, Sliding.OFFSET, 0));

				const c1 = new CFrame(0, -(Sliding.OFFSET / 2), 0);
				if (isCrouchFallLand) {
					this.tweenCollisionPartC1(c1);
				} else {
					this.instance.CollisionPart.Weld.C1 = c1;
				}

				this.tweenCameraOffset(new Vector3(0, -Sliding.OFFSET, 0));

				break;
			}
			default: {
				// Always tween when increasing collision part size to prevent clipping
				this.collisionPartSizeTween = TweenService.Create(
					this.instance.CollisionPart,
					new TweenInfo(Detection.COLLISION_PART_TWEEN_TIME),
					{
						Size: Detection.COLLISION_PART_SIZE,
					},
				);
				this.collisionPartSizeTween.Play();

				const c1 = new CFrame();
				if (isCrouchFallLand) {
					this.tweenCollisionPartC1(c1);
				} else {
					this.instance.CollisionPart.Weld.C1 = c1;
				}

				this.tweenCameraOffset(Vector3.zero);

				break;
			}
		}
	}

	private updateTilt(): void {
		const angle = math.asin(this.cameraController.camera.CFrame.LookVector.Y ?? 0);
		if (math.abs(angle - this.prevTiltAngle) >= 0.01) {
			if (this.cameraController.getCameraMode() !== Enum.CameraMode.LockFirstPerson)
				this.tiltCharacter.update(angle);
			Events.UpdateCharacterTilt.fire(angle);
			this.prevTiltAngle = angle;
		}
	}

	private tweenCollisionPartC1(c1: CFrame): void {
		this.collisionPartC1Tween = TweenService.Create(
			this.instance.CollisionPart.Weld,
			new TweenInfo(Detection.COLLISION_PART_TWEEN_TIME),
			{
				C1: c1,
			},
		);
		this.collisionPartC1Tween.Play();
	}

	private tweenCameraOffset(offset: Vector3): void {
		TweenService.Create(this.instance.Humanoid, new TweenInfo(Detection.CAMERA_OFFSET_TWEEN_TIME), {
			CameraOffset: offset,
		}).Play();
	}

	private tiltCameraForWallRun(direction?: WallDirection): void {
		let tiltAngle = 0;
		if (direction === WallDirection.Left) {
			tiltAngle = -WallRunning.CAMERA_TILT_ANGLE;
		} else if (direction === WallDirection.Right) {
			tiltAngle = WallRunning.CAMERA_TILT_ANGLE;
		}
		TweenService.Create(this.cameraTiltZ, new TweenInfo(Detection.CAMERA_OFFSET_TWEEN_TIME), {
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

	private getWallSide(normal: Vector3): WallDirection {
		return normal.Dot(this.instance.GetPivot().RightVector) > 0 ? WallDirection.Left : WallDirection.Right;
	}

	private getHorizontalVelocity(): Vector3 {
		const velocity = this.instance.HumanoidRootPart.AssemblyLinearVelocity;
		return new Vector3(velocity.X, 0, velocity.Z);
	}
}

export default MovementCharacterComponent;
