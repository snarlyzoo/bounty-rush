import { Components } from "@flamework/components";
import { Controller, OnStart } from "@flamework/core";
import { ContextActionService, Players, StarterGui, UserInputService } from "@rbxts/services";
import Signal from "@rbxts/signal";
import { MovementCharacterComponent } from "client/components/movement";
import { WeaponCharacterComponent } from "client/components/weapons";
import { Events } from "client/network";
import { SlotType } from "shared/types/weapons";

@Controller()
class CharacterController implements OnStart {
	constructor(private components: Components) {}

	readonly WeaponCharacterAdded = new Signal<(weaponCharacter: WeaponCharacterComponent) => void>();

	private movementCharacter: MovementCharacterComponent | undefined;
	private weaponCharacter: WeaponCharacterComponent | undefined;

	onStart(): void {
		Players.LocalPlayer.CharacterAdded.Connect((character) => this.onCharacterAdded(character));

		this.setResetButtonCallback();
		this.setupControls();

		print("CharacterController started");
	}

	private setResetButtonCallback(): void {
		const resetBindableEvent = new Instance("BindableEvent");
		resetBindableEvent.Event.Connect(() => Events.ResetCharacter.fire());
		const setupResetCallback = () => {
			const [success] = pcall(() => StarterGui.SetCore("ResetButtonCallback", resetBindableEvent));
			if (!success) task.delay(1, setupResetCallback);
		};
		setupResetCallback();
	}

	private setupControls(): void {
		UserInputService.JumpRequest.Connect(() => this.onJumpRequest());

		ContextActionService.BindAction(
			"Sprint",
			(...args) => this.onSprintAction(...args),
			false,
			Enum.KeyCode.LeftShift,
		);

		ContextActionService.BindAction(
			"Crouch",
			(...args) => this.onCrouchAction(...args),
			false,
			Enum.KeyCode.LeftControl,
			Enum.KeyCode.C,
		);

		ContextActionService.BindAction(
			"EquipWeapon",
			(...args) => this.onEquipWeaponAction(...args),
			false,
			Enum.KeyCode.One,
			Enum.KeyCode.Two,
		);

		ContextActionService.BindAction(
			"DropCurrentWeapon",
			(...args) => this.onDropCurrentWeaponAction(...args),
			false,
			Enum.KeyCode.G,
		);

		ContextActionService.BindAction(
			"ActivateWeapon",
			(...args) => this.onActivateWeaponAction(...args),
			false,
			Enum.UserInputType.MouseButton1,
		);
	}

	private onCharacterAdded(character: Model): void {
		const humanoid = character.WaitForChild("Humanoid");
		if (!humanoid || !humanoid.IsA("Humanoid")) {
			warn("Humanoid not found");
			return;
		}

		this.movementCharacter = this.components.addComponent<MovementCharacterComponent>(character);
		this.weaponCharacter = this.components.addComponent<WeaponCharacterComponent>(character);

		humanoid.HealthChanged.Connect((health) => {
			if (health <= 0) humanoid.ChangeState(Enum.HumanoidStateType.Dead);
		});
		humanoid.Died.Connect(() => {
			this.components.removeComponent<MovementCharacterComponent>(character);
			this.components.removeComponent<WeaponCharacterComponent>(character);
		});

		this.WeaponCharacterAdded.Fire(this.weaponCharacter);
	}

	private onJumpRequest(): void {
		this.movementCharacter?.handleJumpRequest();
	}

	private onSprintAction(actionName: string, inputState: Enum.UserInputState, inputObject: InputObject): void {
		if (inputState === Enum.UserInputState.Begin) {
			this.movementCharacter?.handleSprintAction(true);
		} else if (inputState === Enum.UserInputState.End) {
			this.movementCharacter?.handleSprintAction(false);
		}
	}

	private onCrouchAction(actionName: string, inputState: Enum.UserInputState, inputObject: InputObject): void {
		if (inputState === Enum.UserInputState.Begin) {
			this.movementCharacter?.handleCrouchAction(true);
		} else if (inputState === Enum.UserInputState.End) {
			this.movementCharacter?.handleCrouchAction(false);
		}
	}

	private onEquipWeaponAction(actionName: string, inputState: Enum.UserInputState, inputObject: InputObject): void {
		if (inputState !== Enum.UserInputState.Begin) return;

		if (inputObject.KeyCode === Enum.KeyCode.One) {
			this.weaponCharacter?.equip(SlotType.Primary);
		} else if (inputObject.KeyCode === Enum.KeyCode.Two) {
			this.weaponCharacter?.equip(SlotType.Secondary);
		}
	}

	private onDropCurrentWeaponAction(
		actionName: string,
		inputState: Enum.UserInputState,
		inputObject: InputObject,
	): void {
		if (inputState !== Enum.UserInputState.Begin) return;

		this.weaponCharacter?.dropCurrentWeapon();
	}

	private onActivateWeaponAction(
		actionName: string,
		inputState: Enum.UserInputState,
		inputObject: InputObject,
	): void {
		if (inputState === Enum.UserInputState.Begin) {
			this.weaponCharacter?.getCurrentWeapon()?.activate(true);
		} else if (inputState === Enum.UserInputState.End) {
			this.weaponCharacter?.getCurrentWeapon()?.activate(false);
		}
	}
}

export default CharacterController;
