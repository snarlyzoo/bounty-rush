import { Components } from "@flamework/components";
import { Controller, OnStart } from "@flamework/core";
import { Players, StarterGui, UserInputService } from "@rbxts/services";
import Signal from "@rbxts/signal";
import { MovementCharacterComponent, WeaponCharacterComponent } from "client/components/characters";
import { FirearmClientComponent } from "client/components/weapons/firearms";
import { Events } from "client/network";
import { SlotType } from "shared/types/weapons";
import CameraController from "./CameraController";
import InputController from "./InputController";

@Controller()
class CharacterController implements OnStart {
	constructor(
		private readonly components: Components,
		private readonly cameraController: CameraController,
		private readonly inputController: InputController,
	) {}

	readonly WeaponCharacterAdded = new Signal<(weaponCharacter: WeaponCharacterComponent) => void>();
	readonly CharacterDied = new Signal<() => void>();

	private movementCharacter: MovementCharacterComponent | undefined;
	private weaponCharacter: WeaponCharacterComponent | undefined;

	onStart(): void {
		this.configCoreGui();

		this.cameraController.changeCameraMode(Enum.CameraMode.LockFirstPerson);

		const player = Players.LocalPlayer;
		if (player.Character) this.onCharacterAdded(player.Character);
		player.CharacterAdded.Connect((character) => this.onCharacterAdded(character));

		this.connectInputHandlers();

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

	private connectInputHandlers(): void {
		UserInputService.JumpRequest.Connect(() => this.movementCharacter?.handleJumpRequest());

		this.inputController.Character.SprintPressed.Connect(() => this.movementCharacter?.handleSprintAction(true));
		this.inputController.Character.SprintReleased.Connect(() => this.movementCharacter?.handleSprintAction(false));

		this.inputController.Character.CrouchPressed.Connect(() => this.movementCharacter?.handleCrouchAction(true));
		this.inputController.Character.CrouchReleased.Connect(() => this.movementCharacter?.handleCrouchAction(false));

		this.inputController.Character.EquipPrimaryWeaponPressed.Connect(() =>
			this.weaponCharacter?.equip(SlotType.Primary),
		);
		this.inputController.Character.EquipSecondaryWeaponPressed.Connect(() =>
			this.weaponCharacter?.equip(SlotType.Secondary),
		);

		this.inputController.Character.DropWeaponPressed.Connect(() => this.weaponCharacter?.dropCurrentWeapon());

		this.inputController.Character.ActivateWeaponPressed.Connect(() =>
			this.weaponCharacter?.getCurrentWeapon()?.activate(true),
		);
		this.inputController.Character.ActivateWeaponReleased.Connect(() =>
			this.weaponCharacter?.getCurrentWeapon()?.activate(false),
		);

		this.inputController.Character.ReloadWeaponPressed.Connect(() => {
			const currentWeapon = this.weaponCharacter?.getCurrentWeapon();
			if (currentWeapon && currentWeapon instanceof FirearmClientComponent)
				(currentWeapon as FirearmClientComponent).reload();
		});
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

		this.inputController.enableCharacterContext();

		humanoid.HealthChanged.Connect((health) => {
			if (health <= 0) humanoid.ChangeState(Enum.HumanoidStateType.Dead);
		});
		humanoid.Died.Connect(() => {
			this.components.removeComponent<MovementCharacterComponent>(character);
			this.components.removeComponent<WeaponCharacterComponent>(character);

			UserInputService.MouseBehavior = Enum.MouseBehavior.Default;
			UserInputService.MouseIconEnabled = true;

			this.cameraController.changeCameraType(Enum.CameraType.Scriptable);

			this.inputController.disableCharacterContext();

			this.CharacterDied.Fire();
		});

		this.WeaponCharacterAdded.Fire(this.weaponCharacter);
	}
}

export default CharacterController;
