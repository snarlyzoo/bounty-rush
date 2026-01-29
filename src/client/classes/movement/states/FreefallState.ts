import { Speeds } from "shared/constants/movement";
import { MovementStateType, WallDirection } from "shared/types/movement";
import MovementState from "./MovementState";

class FreefallState extends MovementState {
	readonly stateType = MovementStateType.Freefall;

	enter() {
		this.context.controllerManager.ActiveController = this.context.airController;
		this.context.controllerManager.MovingDirection = Vector3.zero;

		this.context.humanoid.ChangeState(Enum.HumanoidStateType.Freefall);

		return undefined;
	}

	update() {
		const moveDirection = this.context.humanoid.MoveDirection;
		this.context.applyAirControlImpulse(moveDirection);

		if (this.context.hasCompletedJump() && this.context.performGroundCheck()) return MovementStateType.Landed;

		const inputVector = this.context.character.GetPivot().VectorToObjectSpace(moveDirection);
		if (
			inputVector.Z < -0.5 &&
			math.abs(inputVector.X) > 0.5 &&
			this.context.performWallCheck(inputVector.X < 0 ? WallDirection.Left : WallDirection.Right) &&
			this.context.isAtSpeed(Speeds.RUNNING)
		)
			return MovementStateType.WallRunning;

		return undefined;
	}
}

export default FreefallState;
