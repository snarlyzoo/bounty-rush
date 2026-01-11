import { Component } from "@flamework/components";
import CameraController from "client/controllers/CameraController";
import CharacterController from "client/controllers/CharacterController";
import ProjectileCaster from "client/controllers/ProjectileCaster";
import WeaponVFXManager from "client/controllers/WeaponVFXManager";
import { Events } from "client/network";
import { DEFAULT_PROJECTILE_MODIFIER } from "shared/constants/projectiles";
import { ProjectileModifier } from "shared/types/projectiles";
import { ProjectileFirearmAttributes, ProjectileFirearmInstance } from "shared/types/weapons";
import FirearmClientComponent from "./FirearmClientComponent";

@Component({
	defaults: {
		ProjectileSpeed: DEFAULT_PROJECTILE_MODIFIER.speed,
		ProjectileAcceleration: DEFAULT_PROJECTILE_MODIFIER.acceleration,
		ProjectileLifetime: DEFAULT_PROJECTILE_MODIFIER.lifetime,
	},
})
abstract class ProjectileFirearmClientComponent<
	A extends ProjectileFirearmAttributes = ProjectileFirearmAttributes,
> extends FirearmClientComponent<A, ProjectileFirearmInstance> {
	constructor(
		cameraController: CameraController,
		characterController: CharacterController,
		weaponVFXManager: WeaponVFXManager,
		private projectileCaster: ProjectileCaster,
	) {
		super(cameraController, characterController, weaponVFXManager);
	}

	private projectileImpactEvent = new Instance("BindableEvent");

	override async onStart() {
		await super.onStart();

		this.projectileImpactEvent.Event.Connect((raycastResult) => this.onImpact(raycastResult));
	}

	override fireBullet(origin: Vector3, direction: Vector3) {
		const projectileModifier: ProjectileModifier = {
			speed: this.attributes.ProjectileSpeed,
			acceleration: this.attributes.ProjectileAcceleration,
			lifetime: this.attributes.ProjectileLifetime,
			barrelOrigin: this.instance.Handle.Barrel.WorldPosition,
			onImpact: this.projectileImpactEvent,
		};

		const prefab = this.instance.ProjectilePrefab.Value;
		if (prefab && prefab.IsA("PVInstance")) {
			projectileModifier.pvInstance = prefab.Clone();
		} else {
			warn(`ProjectilePrefab is not a PVInstance for firearm ${this.instance.Name}`);
		}

		this.projectileCaster.castProjectile(origin, direction, this.raycastParams, projectileModifier);

		Events.FireProjectile(origin, direction);

		return undefined;
	}
}

export default ProjectileFirearmClientComponent;
