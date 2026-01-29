import { Component, Components } from "@flamework/components";
import { OnStart } from "@flamework/core";
import { Players } from "@rbxts/services";
import { createControllerManager, createMovementCollider } from "server/utils/characters";
import { MovementCharacterComponent } from "shared/components/characters";
import DisposableComponent from "shared/components/DisposableComponent";
import InputContextsComponent from "shared/components/InputContextsComponent";

@Component()
class GamePlayerComponent extends DisposableComponent<{}, Player> implements OnStart {
	constructor(private readonly components: Components) {
		super();
	}

	private movementCharacter: MovementCharacterComponent | undefined;

	onStart() {
		this.instance.CharacterAdded.Connect((character) => this.onCharacterAdded(character));
		this.instance.CharacterAppearanceLoaded.Connect((character) => this.onCharacterAppearanceLoaded(character));

		const inputContexts = this.components.addComponent<InputContextsComponent>(
			this.instance.WaitForChild("InputContexts"),
		);
		inputContexts.instance.Character.Camera.StateChanged.Connect((value) => {
			if (this.movementCharacter) this.movementCharacter.setFacingDirection(value as Vector3);
		});
		inputContexts.instance.Character.Jump.Pressed.Connect(() => {
			if (this.movementCharacter) this.movementCharacter.jump();
		});
	}

	private configCharacterParts(character: Model, rootPart: BasePart): void {
		character
			.GetChildren()
			.filter((child) => child.IsA("BasePart"))
			.forEach((part) => {
				part.CanCollide = false;
				if (part !== rootPart) part.Massless = true;
			});
		rootPart.CanQuery = false;
	}

	private onCharacterAdded(character: Model): void {
		try {
			const rootPart = character.WaitForChild("HumanoidRootPart");
			if (!rootPart || !rootPart.IsA("BasePart")) throw "HumanoidRootPart not found";
			character.PrimaryPart = rootPart;

			const humanoid = character.WaitForChild("Humanoid");
			if (!humanoid || !humanoid.IsA("Humanoid")) throw "Humanoid not found";
			humanoid.EvaluateStateMachine = false;

			createControllerManager(character, rootPart);
			createMovementCollider(character, rootPart);
			task.defer(() => this.configCharacterParts(character, rootPart));

			this.movementCharacter = this.components.addComponent<MovementCharacterComponent>(character);

			humanoid.HealthChanged.Connect((health) => {
				if (health <= 0) humanoid.ChangeState(Enum.HumanoidStateType.Dead);
			});
			character.DescendantRemoving.Connect((descendant) => {
				if (descendant === rootPart) humanoid.TakeDamage(humanoid.Health);
			});
			humanoid.Died.Connect(() => {
				this.components.removeComponent<MovementCharacterComponent>(character);
				this.movementCharacter = undefined;

				task.delay(Players.RespawnTime, () => this.instance.LoadCharacterAsync());
			});
		} catch (e) {
			warn(`Failed to setup character for player ${this.instance.Name}: ${e}`);
		}
	}

	private onCharacterAppearanceLoaded(character: Model): void {
		for (const child of character.GetChildren()) {
			if (child.IsA("Accessory")) {
				const handle = child.FindFirstChild("Handle");
				if (handle && handle.IsA("BasePart")) {
					handle.CanQuery = false;
					handle.Massless = false;
				}
			}
		}
	}
}

export default GamePlayerComponent;
