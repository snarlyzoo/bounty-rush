import { Component } from "@flamework/components";
//import Gizmo from "@rbxts/gizmo";
import { Workspace } from "@rbxts/services";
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
	tag: "ProjectileFirearm",
	defaults: {
		ProjectileSpeed: DEFAULT_PROJECTILE_MODIFIER.speed,
		ProjectileAcceleration: DEFAULT_PROJECTILE_MODIFIER.acceleration,
		ProjectileLifetime: DEFAULT_PROJECTILE_MODIFIER.lifetime,
	},
})
class ProjectileFirearmClientComponent<
	A extends ProjectileFirearmAttributes = ProjectileFirearmAttributes,
> extends FirearmClientComponent<A, ProjectileFirearmInstance> {
	constructor(
		cameraController: CameraController,
		characterController: CharacterController,
		weaponVFXManager: WeaponVFXManager,
		private readonly projectileCaster: ProjectileCaster,
	) {
		super(cameraController, characterController, weaponVFXManager);
	}

	private projectileImpactEvent = new Instance("BindableEvent");

	override async onStart() {
		await super.onStart();

		this.projectileImpactEvent.Event.Connect((raycastResult, firedTimestamp) =>
			this.onProjectileImpact(raycastResult, firedTimestamp),
		);
	}

	override fireBullet(origin: Vector3, direction: Vector3) {
		const timestamp = Workspace.GetServerTimeNow();
		const projectileModifier: ProjectileModifier = {
			speed: this.attributes.ProjectileSpeed,
			acceleration: this.attributes.ProjectileAcceleration,
			lifetime: this.attributes.ProjectileLifetime,
			barrelOrigin: this.instance.Handle.Barrel.WorldPosition,
			onImpact: this.projectileImpactEvent,
			onImpactArgs: [timestamp],
		};

		const prefab = this.instance.ProjectilePrefab.Value;
		if (prefab && prefab.IsA("PVInstance")) {
			projectileModifier.pvInstance = prefab.Clone();
		} else {
			warn(`ProjectilePrefab is not a PVInstance for firearm ${this.instance.Name}`);
		}

		this.projectileCaster.castProjectile(origin, direction, this.raycastParams, projectileModifier);

		Events.FireProjectile(origin, direction, timestamp);

		return undefined;
	}

	private onProjectileImpact(raycastResult: RaycastResult, firedTimestamp: number): void {
		const humanoid = raycastResult.Instance.Parent?.FindFirstChildOfClass("Humanoid");
		if (humanoid) {
			/**
			Gizmo.box
				.createWithStyle(
					{ alwaysOnTop: false, color: new Color3(0, 1, 1), transparency: 0.5 },
					raycastResult.Instance.GetPivot(),
					raycastResult.Instance.Size,
				)
				.enable();
			Gizmo.arrow
				.createWithStyle(
					{ color: new Color3(0, 1, 1), scale: 0.05 },
					raycastResult.Position,
					raycastResult.Position.add(raycastResult.Normal),
				)
				.enable();
			*/

			Events.RegisterProjectileHit(raycastResult.Instance, Workspace.GetServerTimeNow(), firedTimestamp);
		}

		this.onImpact(raycastResult);
	}
}

export default ProjectileFirearmClientComponent;
