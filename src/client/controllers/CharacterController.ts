import { Components } from "@flamework/components";
import { Controller, OnStart } from "@flamework/core";
import { ContextActionService, Players, StarterGui, UserInputService } from "@rbxts/services";
import Signal from "@rbxts/signal";
import { MovementCharacterComponent, WeaponCharacterComponent } from "client/components/characters";
import { FirearmClientComponent } from "client/components/weapons/firearms";
import { Events } from "client/network";
import { SlotType } from "shared/types/weapons";
import CameraController from "./CameraController";

@Controller()
class CharacterController implements OnStart {
	constructor(private components: Components, private cameraController: CameraController) {}
	constructor(
		private readonly components: Components,
		private readonly cameraController: CameraController,
	) {}

	readonly WeaponCharacterAdded = new Signal<(weaponCharacter: WeaponCharacterComponent) => void>();
	readonly CharacterDied = new Signal<() => void>();

	private movementCharacter: MovementCharacterComponent | undefined;
	private weaponCharacter: WeaponCharacterComponent | undefined;

	onStart(): void {
		const player = Players.LocalPlayer;
		if (player.Character) this.onCharacterAdded(player.Character);
		player.CharacterAdded.Connect((character) => this.onCharacterAdded(character));

		this.configCoreGui();
		this.setupControls();

		print("CharacterController started");
	}

	getWeaponCharacter(): WeaponCharacterComponent | undefined {
		return this.weaponCharacter;
	}

	private configCoreGui(): void {
		StarterGui.SetCoreGuiEnabled(Enum.CoreGuiType.Health, false);
		StarterGui.SetCoreGuiEnabled(Enum.CoreGuiType.Backpack, false);

		const resetBindableEvent = new Instance("BindableEvent");
		resetBindableEvent.Event.Connect(() => Events.ResetCharacter.fire());
		const setupResetCallback = () => {
			const [success] = pcall(() => StarterGui.SetCore("ResetButtonCallback", resetBindableEvent));
			if (!success) task.delay(1, setupResetCallback);
		};
		setupResetCallback();
	}

	private setupControls(): void {
		this.cameraController.changeCameraMode(Enum.CameraMode.LockFirstPerson);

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

		ContextActionService.BindAction(
			"ReloadFirearm",
			(...args) => this.onReloadFirearmAction(...args),
			false,
			Enum.KeyCode.R,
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

		UserInputService.MouseBehavior = Enum.MouseBehavior.LockCenter;
		UserInputService.MouseIconEnabled = false;

		this.cameraController.setCameraSubject(humanoid);
		this.cameraController.changeCameraType(Enum.CameraType.Custom);

		humanoid.HealthChanged.Connect((health) => {
			if (health <= 0) humanoid.ChangeState(Enum.HumanoidStateType.Dead);
		});
		humanoid.Died.Connect(() => {
			this.components.removeComponent<MovementCharacterComponent>(character);
			this.components.removeComponent<WeaponCharacterComponent>(character);

			UserInputService.MouseBehavior = Enum.MouseBehavior.Default;
			UserInputService.MouseIconEnabled = true;

			this.cameraController.changeCameraType(Enum.CameraType.Scriptable);

			this.CharacterDied.Fire();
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

	private onReloadFirearmAction(actionName: string, inputState: Enum.UserInputState, inputObject: InputObject): void {
		if (inputState !== Enum.UserInputState.Begin) return;

		const currentWeapon = this.weaponCharacter?.getCurrentWeapon();
		if (!currentWeapon || !(currentWeapon instanceof FirearmClientComponent)) return;
		(currentWeapon as FirearmClientComponent).reload();
	}
}

export default CharacterController;
