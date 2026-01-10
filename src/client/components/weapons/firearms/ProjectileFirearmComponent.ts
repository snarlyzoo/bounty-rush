import { Component } from "@flamework/components";
import CameraController from "client/controllers/CameraController";
import CharacterController from "client/controllers/CharacterController";
import ProjectileCaster from "client/controllers/ProjectileCaster";
import { DEFAULT_PROJECTILE_MODIFIER } from "shared/constants/projectiles";
import { ProjectileModifier } from "shared/types/projectiles";
import { ProjectileFirearmAttributes, ProjectileFirearmInstance } from "shared/types/weapons";
import FirearmComponent from "./FirearmComponent";

@Component({
	defaults: {
		ProjectileSpeed: DEFAULT_PROJECTILE_MODIFIER.speed,
		ProjectileAcceleration: DEFAULT_PROJECTILE_MODIFIER.acceleration,
		ProjectileLifetime: DEFAULT_PROJECTILE_MODIFIER.lifetime,
	},
})
abstract class ProjectileFirearmComponent<
	A extends ProjectileFirearmAttributes = ProjectileFirearmAttributes,
> extends FirearmComponent<A, ProjectileFirearmInstance> {
	constructor(
		cameraController: CameraController,
		characterController: CharacterController,
		private projectileCaster: ProjectileCaster,
	) {
		super(cameraController, characterController);
	}

	private projectileImpactEvent = new Instance("BindableEvent");

	override async onStart(): Promise<void> {
		await super.onStart();

		this.projectileImpactEvent.Event.Connect((raycastResult) => this.onImpact(raycastResult));
	}

	override fireBullet(origin: Vector3, direction: Vector3): void {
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
			warn("ProjectilePrefab is not a PVInstance");
		}

		this.projectileCaster.castProjectile(origin, direction, this.raycastParams, projectileModifier);
	}
}

export default ProjectileFirearmComponent;
