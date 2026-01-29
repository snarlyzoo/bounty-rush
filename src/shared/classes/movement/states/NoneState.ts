import { MovementStateType } from "shared/types/movement";
import MovementState from "./MovementState";

class NoneState extends MovementState {
	readonly stateType = MovementStateType.None;

	enter() {
		return undefined;
	}

	update() {
		return undefined;
	}
}

export default NoneState;
