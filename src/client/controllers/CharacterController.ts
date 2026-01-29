import { Components } from "@flamework/components";
import { Controller, OnRender, OnStart } from "@flamework/core";
import { Players } from "@rbxts/services";
import { MovementCharacterComponent } from "shared/components/characters";
import InputContextsComponent from "shared/components/InputContextsComponent";
import CameraController from "./CameraController";

@Controller()
class CharacterController implements OnStart, OnRender {
	constructor(private readonly components: Components, private readonly cameraController: CameraController) {}

	private movementCharacter: MovementCharacterComponent | undefined;

	onStart() {
		const player = Players.LocalPlayer;
		if (player.Character) this.onCharacterAdded(player.Character);
		player.CharacterAdded.Connect((character) => this.onCharacterAdded(character));

		const inputContexts = this.components.addComponent<InputContextsComponent>(
			player.WaitForChild("InputContexts"),
		);
		inputContexts.instance.Character.Camera.StateChanged.Connect((value) => {
			if (this.movementCharacter) this.movementCharacter.setFacingDirection(value as Vector3);
		});
		inputContexts.instance.Character.Jump.Pressed.Connect(() => {
			if (this.movementCharacter) this.movementCharacter.jump();
		});

		print("CharacterController started");
	}

	onRender() {
		if (this.movementCharacter)
			this.cameraController.camera.CFrame = this.cameraController.camera.CFrame.mul(
				CFrame.Angles(0, 0, math.rad(this.movementCharacter.getCameraTiltZ())),
			);
	}

	private onCharacterAdded(character: Model): void {
		try {
			const humanoid = character.WaitForChild("Humanoid");
			if (!humanoid || !humanoid.IsA("Humanoid")) throw "Humanoid not found";

			this.movementCharacter = this.components.addComponent<MovementCharacterComponent>(character);

			this.cameraController.setCameraMode(Enum.CameraMode.LockFirstPerson);

			humanoid.HealthChanged.Connect((health) => {
				if (health <= 0) humanoid.ChangeState(Enum.HumanoidStateType.Dead);
			});
			humanoid.Died.Connect(() => {
				this.components.removeComponent<MovementCharacterComponent>(character);
				this.movementCharacter = undefined;
			});
		} catch (e) {
			warn(`Failed to setup character: ${e}`);
		}
	}
}

export default CharacterController;
