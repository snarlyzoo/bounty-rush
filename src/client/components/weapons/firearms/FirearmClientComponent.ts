import { Component } from "@flamework/components";
import { Flamework } from "@flamework/core";
import Signal from "@rbxts/signal";
import { WeaponClientComponent } from "client/components/weapons";
import CameraController from "client/controllers/CameraController";
import CharacterController from "client/controllers/CharacterController";
import WeaponVFXManager from "client/controllers/WeaponVFXManager";
import { Events } from "client/network";
import { HITBOX_COLLISION_GROUP } from "shared/constants/characters";
import {
	FireMode,
	FirearmAttributes,
	FirearmInstance,
	FirearmAnimations,
	BurstFirearmAttributes,
} from "shared/types/weapons";

type FirearmAnimationTracks = Partial<Record<keyof FirearmAnimations, AnimationTrack>>;

const isBurstFirearmAttributes = Flamework.createGuard<BurstFirearmAttributes>();

@Component()
abstract class FirearmClientComponent<
	A extends FirearmAttributes = FirearmAttributes,
	I extends FirearmInstance = FirearmInstance,
> extends WeaponClientComponent<A, I> {
	constructor(
		protected readonly cameraController: CameraController,
		characterController: CharacterController,
		protected readonly weaponVFXManager: WeaponVFXManager,
	) {
		super(characterController);
	}

	readonly IsReloadingChanged = new Signal<(isReloading: boolean) => void>();

	override characterAnimationTracks: FirearmAnimationTracks = {};
	override viewmodelAnimationTracks: FirearmAnimationTracks = {};

	protected raycastParams = new RaycastParams();

	private toFire = false;
	private isFiring = false;
	private isReloading = false;

	private burstFirearmAttributes: BurstFirearmAttributes | undefined;

	override async onStart() {
		await super.onStart();

		if (this.weaponCharacter) {
			this.raycastParams.FilterDescendantsInstances = [this.weaponCharacter.instance];
			this.raycastParams.CollisionGroup = HITBOX_COLLISION_GROUP;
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

			if (this.isReloading) {
				this.isReloading = false;
				this.IsReloadingChanged.Fire(false);
			}

			task.spawn(() => {
				while (this.toFire && this.equipped && this.attributes.AmmoCount > 0) {
					if (this.burstFirearmAttributes) {
						for (let i = 0; i < this.burstFirearmAttributes.BurstCount; i++) {
							this.fire();
							if (this.attributes.AmmoCount <= 0) break;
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

	reload(): void {
		if (!this.equipped || this.isFiring || this.isReloading) return;
		if (this.attributes.AmmoCount >= this.attributes.MagazineSize) return;

		this.isReloading = true;
		this.IsReloadingChanged.Fire(true);

		this.characterAnimationTracks.Reload?.Play(0);
		this.viewmodelAnimationTracks.Reload?.Play(0);

		task.delay(this.attributes.ReloadTime, () => {
			if (!this.isReloading) return;

			this.attributes.AmmoCount = this.attributes.MagazineSize;
			this.isReloading = false;
			this.IsReloadingChanged.Fire(false);

			Events.ReloadFirearm();
		});
	}

	getIsReloading(): boolean {
		return this.isReloading;
	}

	protected fire(): void {
		const cameraCFrame = this.cameraController.camera.CFrame;

		const origin = cameraCFrame.Position;
		const direction = cameraCFrame.LookVector;

		this.fireBullet(origin, direction);
		this.attributes.AmmoCount--;

		this.weaponVFXManager.renderFirearmVFX(this);

		this.characterAnimationTracks.Fire?.Play(0);
		this.viewmodelAnimationTracks.Fire?.Play(0);
	}

	protected abstract fireBullet(origin: Vector3, direction: Vector3): RaycastResult | undefined;

	protected onImpact(raycastResult: RaycastResult): void {
		const humanoid = raycastResult.Instance.Parent?.FindFirstChildOfClass("Humanoid");
		if (humanoid)
			print(`Hit ${humanoid.Parent?.Name} with ${this.instance.Name} for ${this.attributes.Damage} damage`);
	}
}

export default FirearmClientComponent;
