export interface InputContextsInstance extends Folder {
	Character: InputContext & {
		Camera: InputAction;
		Jump: InputAction;
	};
}
