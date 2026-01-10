import { Components } from "@flamework/components";
import { Controller, OnStart } from "@flamework/core";
import { TiltCharacterComponent } from "client/components/movement";
import { Events } from "client/network";
import { ProjectileModifier, ProjectileRecord } from "shared/types/projectiles";
import ProjectileCaster from "./ProjectileCaster";

@Controller()
class ReplicationHandler implements OnStart {
	constructor(private components: Components, private projectileCaster: ProjectileCaster) {}

	private tiltCharacterMap = new Map<Model, TiltCharacterComponent>();

	onStart(): void {
		Events.CharacterTiltChanged.connect((character, angle) => this.onCharacterTiltChanged(character, angle));

		Events.ProjectileFired.connect((...args) => this.onProjectileFired(...args));

		print("ReplicationHandler started");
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

	private onProjectileFired(caster: Player, projectileRecord: ProjectileRecord, prefab: PVInstance): void {
		const { origin, velocity, acceleration, lifetime } = projectileRecord;

		const raycastParams = new RaycastParams();
		if (caster.Character) {
			raycastParams.FilterDescendantsInstances = [caster.Character];
			raycastParams.FilterType = Enum.RaycastFilterType.Exclude;
		}

		const projectileModifier: ProjectileModifier = {
			speed: velocity.Magnitude,
			acceleration,
			lifetime,
			pvInstance: prefab.Clone(),
		};

		this.projectileCaster.castProjectile(origin, velocity.Unit, raycastParams, projectileModifier);
	}
}

export default ReplicationHandler;
