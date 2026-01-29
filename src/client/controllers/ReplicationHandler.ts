import { Components } from "@flamework/components";
import { Controller, OnStart } from "@flamework/core";
import { Workspace } from "@rbxts/services";
import { TiltCharacterComponent } from "client/components/characters";
import { Events } from "client/network";
import { HitscanFirearmComponent, ProjectileFirearmComponent } from "shared/components/weapons/firearms";
import { ProjectileModifier, ProjectileRecord } from "shared/types/projectiles";
import { HitscanFirearmInstance, ProjectileFirearmInstance } from "shared/types/weapons";
import { getSingleComponent } from "shared/utils/components";
import ProjectileCaster from "./ProjectileCaster";
import WeaponVFXManager from "./WeaponVFXManager";

@Controller()
class ReplicationHandler implements OnStart {
	constructor(
		private readonly components: Components,
		private readonly weaponVFXManager: WeaponVFXManager,
		private readonly projectileCaster: ProjectileCaster,
	) {}

	private tiltCharacterMap = new Map<Model, TiltCharacterComponent>();

	onStart(): void {
		Events.CharacterTiltChanged.connect((character, angle) => this.onCharacterTiltChanged(character, angle));

		Events.HitscanFired.connect((...args) => this.onHitscanFired(...args));
		Events.HitscanClusterFired.connect((...args) => this.onHitscanClusterFired(...args));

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

	private onHitscanFired(firearmInstance: HitscanFirearmInstance, endPosition: Vector3): void {
		try {
			const firearm = getSingleComponent(
				this.components,
				HitscanFirearmComponent,
				firearmInstance,
				"HitscanFirearmComponent",
			);
			if (!firearm.instance.Parent?.IsDescendantOf(Workspace)) throw "Firearm not in workspace";

			const prefab = firearm.instance.BeamPrefab.Value;
			if (prefab && prefab.IsA("Beam"))
				this.weaponVFXManager.renderBeam(firearm.instance.Handle.Barrel.WorldPosition, endPosition, prefab);

			this.weaponVFXManager.renderFireEffects(firearm);
		} catch (err) {
			warn(`Failed to render hitscan for firearm ${firearmInstance.Name}: ${err}`);
		}
	}

	private onHitscanClusterFired(firearmInstance: HitscanFirearmInstance, endPositions: Vector3[]): void {
		try {
			const firearm = getSingleComponent(
				this.components,
				HitscanFirearmComponent,
				firearmInstance,
				"HitscanFirearmComponent",
			);
			if (!firearm.instance.Parent?.IsDescendantOf(Workspace)) throw "Firearm not in workspace";

			const prefab = firearm.instance.BeamPrefab.Value;
			if (prefab && prefab.IsA("Beam")) {
				endPositions.forEach((endPosition) =>
					this.weaponVFXManager.renderBeam(firearm.instance.Handle.Barrel.WorldPosition, endPosition, prefab),
				);
			}

			this.weaponVFXManager.renderFireEffects(firearm);
		} catch (err) {
			warn(`Failed to render hitscan cluster for firearm ${firearmInstance.Name}: ${err}`);
		}
	}

	private onProjectileFired(firearmInstance: ProjectileFirearmInstance, projectileRecord: ProjectileRecord): void {
		try {
			const firearm = getSingleComponent(
				this.components,
				ProjectileFirearmComponent,
				firearmInstance,
				"ProjectileFirearmComponent",
			);
			if (!firearm.instance.Parent?.IsDescendantOf(Workspace)) throw "Firearm not in workspace";

			const prefab = firearm.instance.ProjectilePrefab.Value;
			if (prefab && prefab.IsA("PVInstance")) {
				const { origin, velocity, acceleration, lifetime } = projectileRecord;

				const raycastParams = new RaycastParams();
				raycastParams.FilterDescendantsInstances = [firearm.instance.Parent];
				raycastParams.FilterType = Enum.RaycastFilterType.Exclude;

				const projectileModifier: ProjectileModifier = {
					speed: velocity.Magnitude,
					acceleration,
					lifetime,
					pvInstance: prefab.Clone(),
					barrelOrigin: firearm.instance.Handle.Barrel.WorldPosition,
				};

				this.projectileCaster.castProjectile(origin, velocity, raycastParams, projectileModifier);
			}

			this.weaponVFXManager.renderFireEffects(firearm);
		} catch (err) {
			warn(`Failed to render projectile for firearm ${firearmInstance.Name}: ${err}`);
		}
	}
}

export default ReplicationHandler;
