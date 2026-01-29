import { Controller, OnStart } from "@flamework/core";
import { Players } from "@rbxts/services";
import Signal from "@rbxts/signal";

class CharacterInputSignals {
	readonly SprintPressed = new Signal<() => void>();
	readonly SprintReleased = new Signal<() => void>();

	readonly CrouchPressed = new Signal<() => void>();
	readonly CrouchReleased = new Signal<() => void>();

	readonly EquipPrimaryWeaponPressed = new Signal<() => void>();
	readonly EquipSecondaryWeaponPressed = new Signal<() => void>();

	readonly DropWeaponPressed = new Signal<() => void>();

	readonly ActivateWeaponPressed = new Signal<() => void>();
	readonly ActivateWeaponReleased = new Signal<() => void>();

	readonly ReloadWeaponPressed = new Signal<() => void>();
}

interface InputContexts extends Folder {
	CharacterContext: InputContext;
}

@Controller()
class InputController implements OnStart {
	readonly Character = new CharacterInputSignals();

	private readonly inputContexts = this.createInputContexts();

	onStart() {
		this.inputContexts.Parent = Players.LocalPlayer;

		this.setupCharacterInputs();

		print("InputController started");
	}

	enableCharacterContext(): void {
		this.inputContexts.CharacterContext.Enabled = true;
	}

	disableCharacterContext(): void {
		this.inputContexts.CharacterContext.Enabled = false;
	}

	private setupCharacterInputs(): void {
		const sprintAction = this.createInputAction(
			"SprintAction",
			this.inputContexts.CharacterContext,
			Enum.InputActionType.Bool,
			[Enum.KeyCode.LeftShift],
		);
		sprintAction.Pressed.Connect(() => this.Character.SprintPressed.Fire());
		sprintAction.Released.Connect(() => this.Character.SprintReleased.Fire());

		const crouchAction = this.createInputAction(
			"CrouchAction",
			this.inputContexts.CharacterContext,
			Enum.InputActionType.Bool,
			[Enum.KeyCode.LeftControl, Enum.KeyCode.C],
		);
		crouchAction.Pressed.Connect(() => this.Character.CrouchPressed.Fire());
		crouchAction.Released.Connect(() => this.Character.CrouchReleased.Fire());

		const equipPrimaryWeaponAction = this.createInputAction(
			"EquipPrimaryWeaponAction",
			this.inputContexts.CharacterContext,
			Enum.InputActionType.Bool,
			[Enum.KeyCode.One],
		);
		equipPrimaryWeaponAction.Pressed.Connect(() => this.Character.EquipPrimaryWeaponPressed.Fire());

		const equipSecondaryWeaponAction = this.createInputAction(
			"EquipSecondaryWeaponAction",
			this.inputContexts.CharacterContext,
			Enum.InputActionType.Bool,
			[Enum.KeyCode.Two],
		);
		equipSecondaryWeaponAction.Pressed.Connect(() => this.Character.EquipSecondaryWeaponPressed.Fire());

		const dropWeaponAction = this.createInputAction(
			"DropWeaponAction",
			this.inputContexts.CharacterContext,
			Enum.InputActionType.Bool,
			[Enum.KeyCode.G],
		);
		dropWeaponAction.Pressed.Connect(() => this.Character.DropWeaponPressed.Fire());

		const activateWeaponAction = this.createInputAction(
			"ActivateWeaponAction",
			this.inputContexts.CharacterContext,
			Enum.InputActionType.Bool,
			[Enum.KeyCode.MouseLeftButton],
		);
		activateWeaponAction.Pressed.Connect(() => this.Character.ActivateWeaponPressed.Fire());
		activateWeaponAction.Released.Connect(() => this.Character.ActivateWeaponReleased.Fire());

		const reloadWeaponAction = this.createInputAction(
			"ReloadWeaponAction",
			this.inputContexts.CharacterContext,
			Enum.InputActionType.Bool,
			[Enum.KeyCode.R],
		);
		reloadWeaponAction.Pressed.Connect(() => this.Character.ReloadWeaponPressed.Fire());
	}

	private createInputAction(
		name: string,
		parent: Instance,
		actionType: Enum.InputActionType,
		keyCodes: Enum.KeyCode[],
	): InputAction {
		const inputAction = new Instance("InputAction");
		inputAction.Name = name;
		inputAction.Type = actionType;
		inputAction.Parent = parent;

		keyCodes.forEach((keyCode, index) => {
			const inputBinding = new Instance("InputBinding");
			inputBinding.Name = `KeyboardBinding${index + 1}`;
			inputBinding.KeyCode = keyCode;
			inputBinding.Parent = inputAction;
		});

		return inputAction;
	}

	private createInputContexts(): InputContexts {
		const folder = new Instance("Folder");
		folder.Name = "InputContexts";

		const characterContext = new Instance("InputContext");
		characterContext.Name = "CharacterContext";
		characterContext.Enabled = false;
		characterContext.Parent = folder;

		return folder as InputContexts;
	}
}

export default InputController;
