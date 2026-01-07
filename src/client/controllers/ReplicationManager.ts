import { Components } from "@flamework/components";
import { Controller, OnStart } from "@flamework/core";
import { TiltCharacterComponent } from "client/components/movement";
import { Events } from "client/network";

@Controller()
class ReplicationManager implements OnStart {
	constructor(private components: Components) {}

	private tiltCharacterMap = new Map<Model, TiltCharacterComponent>();

	onStart(): void {
		Events.CharacterTiltChanged.connect((character, angle) => this.onCharacterTiltChanged(character, angle));

		print("ReplicationManager started");
	}

	private onCharacterTiltChanged(character: Model, angle?: number): void {
		let tiltCharacter = this.tiltCharacterMap.get(character);
		if (!tiltCharacter) {
			tiltCharacter = this.components.addComponent<TiltCharacterComponent>(character);
			this.tiltCharacterMap.set(character, tiltCharacter);

			character.Destroying.Connect(() => {
				this.components.removeComponent<TiltCharacterComponent>(character);
				this.tiltCharacterMap.delete(character);
			});
		}
		tiltCharacter.update(angle);
	}
}

export default ReplicationManager;
