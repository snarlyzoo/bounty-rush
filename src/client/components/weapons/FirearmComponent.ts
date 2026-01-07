import { Component } from "@flamework/components";
import { Players, ReplicatedStorage } from "@rbxts/services";
import { FirearmAttributes, FirearmInstance } from "shared/types/weapons";
import CameraController from "client/controllers/CameraController";
import CharacterController from "client/controllers/CharacterController";
import ProjectileCaster from "client/controllers/ProjectileCaster";
import WeaponComponent from "./WeaponComponent";

@Component({
	tag: "Firearm",
	predicate: (instance) => instance.Parent === Players.LocalPlayer.FindFirstChildOfClass("Backpack"),
})
class FirearmComponent extends WeaponComponent<FirearmAttributes, FirearmInstance> {
	constructor(
		private cameraController: CameraController,
		characterController: CharacterController,
		private projectileCaster: ProjectileCaster,
	) {
		super(characterController);
	}

	private raycastParams = new RaycastParams();

	private projectileImpactEvent = new Instance("BindableEvent");

	override async onStart(): Promise<void> {
		await super.onStart();

		if (this.weaponCharacter) {
			this.raycastParams.FilterDescendantsInstances = [this.weaponCharacter.instance];
			this.raycastParams.FilterType = Enum.RaycastFilterType.Exclude;
		}

		this.projectileImpactEvent.Event.Connect((raycastResult) => this.onProjectileImpact(raycastResult));
	}

	activate(toggle: boolean): void {
		if (toggle) {
			const cameraCFrame = this.cameraController.camera.CFrame;

			const bullet = (ReplicatedStorage.FindFirstChild("Bullet") as BasePart).Clone();

			this.projectileCaster.castProjectile(cameraCFrame.Position, cameraCFrame.LookVector, this.raycastParams, {
				pvInstance: bullet,
				onImpact: this.projectileImpactEvent,
			});
		}
	}

	private onProjectileImpact(raycastResult: RaycastResult): void {
		print(raycastResult.Instance);
	}
}

export default FirearmComponent;
