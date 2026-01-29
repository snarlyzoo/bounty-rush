import { RunService } from "@rbxts/services";
import { Crouching, HIP_HEIGHT } from "shared/constants/movement";
import { MovementStateType } from "shared/types/movement";
import MovementState from "./MovementState";

class CrouchFallState extends MovementState {
	readonly stateType = MovementStateType.CrouchFall;

	enter() {
		this.context.controllerManager.ActiveController = this.context.airController;
		this.context.controllerManager.MovingDirection = Vector3.zero;

		this.context.groundController.GroundOffset = HIP_HEIGHT - Crouching.OFFSET;

		this.context.configCollisionPartForState(this.stateType);

		this.context.humanoid.ChangeState(Enum.HumanoidStateType.Freefall);

		return undefined;
	}

	update() {
		this.context.applyAirControlImpulse(this.context.humanoid.MoveDirection);

		if (this.context.hasCompletedJump() && this.context.performGroundCheck()) return MovementStateType.Landed;
		if (!this.context.getToCrouch()) return MovementStateType.Freefall;
		return undefined;
	}

	override exit(nextStateType: MovementStateType) {
		if (nextStateType === MovementStateType.Landed) {
			this.beginSettleMonitoring();
		} else {
			this.resetCrouchProperties();
		}

		return true;
	}

	private resetCrouchProperties(delayed = false) {
		this.context.groundController.GroundOffset = HIP_HEIGHT;
		this.context.configCollisionPartForState(delayed ? this.context.getMovementStateType() : undefined, delayed);
	}

	private beginSettleMonitoring() {
		const startTime = os.clock();
		const connection = RunService.PostSimulation.Connect(() => {
			const velocityY = this.context.rootPart.AssemblyLinearVelocity.Y;
			const elapsed = os.clock() - startTime;

			const minTimeReached = elapsed >= Crouching.FALL_MIN_SETTLE_TIME;
			const velocitySettled = math.abs(velocityY) <= Crouching.FALL_SETTLE_THRESHOLD;
			const maxTimeReached = elapsed >= Crouching.FALL_MAX_SETTLE_TIME;
			if (minTimeReached && (velocitySettled || maxTimeReached)) {
				this.resetCrouchProperties(true);
				connection.Disconnect();
			}
		});
	}
}

export default CrouchFallState;
