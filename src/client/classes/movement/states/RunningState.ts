import { Speeds } from "shared/constants/movement";
import { MovementStateType } from "shared/types/movement";
import MovementState from "./MovementState";

class RunningState extends MovementState {
	readonly stateType = MovementStateType.Running;

	enter() {
		this.context.controllerManager.BaseMoveSpeed = Speeds.RUNNING;

		this.context.humanoid.ChangeState(Enum.HumanoidStateType.Running);

		return undefined;
	}

	update() {
		this.context.controllerManager.MovingDirection = this.context.humanoid.MoveDirection;

		if (this.context.performGroundCheck()) {
			if (!this.context.getToSprint()) return MovementStateType.Walking;
			return undefined;
		}
		return MovementStateType.Freefall;
	}
}

export default RunningState;
