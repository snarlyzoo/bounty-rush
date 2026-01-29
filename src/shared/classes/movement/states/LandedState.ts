import { Physics } from "shared/constants/movement";
import { MovementStateType } from "shared/types/movement";
import MovementState from "./MovementState";

class LandedState extends MovementState {
	readonly stateType = MovementStateType.Landed;

	private prevStateType = MovementStateType.None;

	enter(prevStateType: MovementStateType) {
		if (this.context.groundSensor.SensedPart?.HasTag("Trampoline")) {
			const velocity = this.context.getMaxTrackedVelocity();
			this.context.rootPart.AssemblyLinearVelocity = new Vector3(velocity.X, math.abs(velocity.Y), velocity.Z);
			return MovementStateType.Freefall;
		}

		this.context.controllerManager.ActiveController = this.context.groundController;

		this.context.groundController.Friction = 0;

		this.context.humanoid.ChangeState(Enum.HumanoidStateType.Landed);

		this.prevStateType = prevStateType;

		return undefined;
	}

	update() {
		this.context.controllerManager.MovingDirection = this.context.humanoid.MoveDirection;

		if (this.context.performGroundCheck()) {
			if (this.prevStateType === MovementStateType.CrouchFall) return MovementStateType.Crouched;
			return MovementStateType.Walking;
		}
		return MovementStateType.Freefall;
	}

	override exit() {
		this.context.groundController.Friction = Physics.DEFAULT_FRICTION;
		return true;
	}
}

export default LandedState;
