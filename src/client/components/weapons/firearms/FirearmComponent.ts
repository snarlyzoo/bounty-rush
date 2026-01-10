import { Component } from "@flamework/components";
import { Flamework } from "@flamework/core";
import { WeaponComponent } from "client/components/weapons";
import CameraController from "client/controllers/CameraController";
import CharacterController from "client/controllers/CharacterController";
import { BurstFirearmAttributes, FirearmAttributes, FirearmInstance, FireMode } from "shared/types/weapons";

const isBurstFirearmAttributes = Flamework.createGuard<BurstFirearmAttributes>();

@Component()
abstract class FirearmComponent<A extends FirearmAttributes, I extends FirearmInstance> extends WeaponComponent<A, I> {
	constructor(protected cameraController: CameraController, characterController: CharacterController) {
		super(characterController);
	}

	protected raycastParams = new RaycastParams();

	private toFire = false;
	private isFiring = false;

	private burstFirearmAttributes: BurstFirearmAttributes | undefined;

	override async onStart(): Promise<void> {
		await super.onStart();

		if (this.weaponCharacter) {
			this.raycastParams.FilterDescendantsInstances = [this.weaponCharacter.instance];
			this.raycastParams.FilterType = Enum.RaycastFilterType.Exclude;
		}

		if (this.attributes.FireMode === FireMode.Burst) {
			const burstFirearmAttributes = {
				...this.attributes,
				BurstCount: this.instance.GetAttribute("BurstCount"),
				BurstRPM: this.instance.GetAttribute("BurstRPM"),
			};
			if (!isBurstFirearmAttributes(burstFirearmAttributes))
				throw "FireMode is Burst but BurstFirearmAttributes are invalid";
			this.burstFirearmAttributes = burstFirearmAttributes;
		}
	}

	activate(toggle: boolean): void {
		this.toFire = toggle;

		if (this.toFire && !this.isFiring) {
			this.isFiring = true;

			task.spawn(() => {
				while (this.toFire && this.equipped) {
					if (this.burstFirearmAttributes) {
						for (let i = 0; i < this.burstFirearmAttributes.BurstCount; i++) {
							this.fire();
							if (i < this.burstFirearmAttributes.BurstCount - 1)
								task.wait(60 / this.burstFirearmAttributes.BurstRPM);
						}
					} else {
						this.fire();
					}

					task.wait(60 / this.attributes.RPM);

					if (this.attributes.FireMode !== FireMode.Automatic) break;
				}
				this.isFiring = false;
			});
		}
	}

	protected fire(): void {
		const cameraCFrame = this.cameraController.camera.CFrame;

		const origin = cameraCFrame.Position;
		const direction = cameraCFrame.LookVector;

		this.fireBullet(origin, direction);

		this.characterAnimationTracks.Fire?.Play(0);
		this.viewmodelAnimationTracks.Fire?.Play(0);
	}

	protected abstract fireBullet(origin: Vector3, direction: Vector3): void;

	protected onImpact(raycastResult: RaycastResult): void {
		print(raycastResult.Instance);
	}
}

export default FirearmComponent;
