import { Component, Components } from "@flamework/components";
import { OnRender, OnStart } from "@flamework/core";
import Object from "@rbxts/object-utils";
import { Players, RunService } from "@rbxts/services";
import Signal from "@rbxts/signal";
import Viewmodel from "client/classes/Viewmodel";
import { WeaponClientComponent } from "client/components/weapons";
import CameraController from "client/controllers/CameraController";
import { Events } from "client/network";
import DisposableComponent from "shared/components/DisposableComponent";
import { WeaponCharacterInstance } from "shared/types/characters";
import { SlotType } from "shared/types/weapons";
import { getSingleComponent } from "shared/utils/components";

@Component()
class WeaponCharacterComponent extends DisposableComponent<{}, WeaponCharacterInstance> implements OnStart, OnRender {
	constructor(private components: Components, private cameraController: CameraController) {
		super();
	}

	readonly WeaponEquipped = this.janitor.Add(new Signal<(weapon: WeaponClientComponent) => void>());

	public viewmodel: Viewmodel | undefined;
	private viewmodelPromises: Array<{
		resolve: (viewmodel: Viewmodel) => void;
		reject: (reason?: unknown) => void;
	}> = [];

	private toolJoint: Motor6D | undefined;

	private backpack: Backpack | undefined;

	private weapons = new Map<SlotType, WeaponClientComponent>();
	private currentWeapon: WeaponClientComponent | undefined;

	onStart(): void {
		this.setupViewmodel();

		this.fetchDependencies();

		Object.values(SlotType).forEach((slotType) => {
			if (this.weapons.get(slotType) !== undefined) this.equip(slotType);
		});

		this.janitor.Add(() => {
			this.unequip();
			this.viewmodel?.destroy();
		});

		task.spawn(() => {
			while (this.instance.Humanoid.Health > 0) {
				this.instance.Humanoid.TakeDamage(1);
				task.wait(0.1);
			}
		});
	}

	onRender(dt: number): void {
		this.viewmodel?.update(this.cameraController.camera.CFrame);

		if (this.currentWeapon) {
			for (const descendant of this.currentWeapon.instance.GetDescendants()) {
				if (descendant.IsA("BasePart")) {
					descendant.CastShadow = false;
					descendant.LocalTransparencyModifier = 0;
				} else if (descendant.IsA("ParticleEmitter")) {
					descendant.LocalTransparencyModifier = 0;
				}
			}
		}
	}

	equip(slotType: SlotType): void {
		const weapon = this.weapons.get(slotType);
		if (weapon === undefined) return;

		if (weapon === this.currentWeapon) return;
		this.unequip();

		this.currentWeapon = weapon;
		weapon.equip();

		/**
		 * Attach the tool to the character after the next animation frame.
		 * This ensures the tool doesn't appear before the equip animation starts.
		 */
		task.spawn(() => {
			RunService.PreAnimation.Wait();
			if (this.currentWeapon) {
				if (this.toolJoint) this.toolJoint.Part1 = weapon.instance.Handle;
				weapon.instance.Parent = this.instance;
			}
		});

		this.WeaponEquipped.Fire(weapon);
		Events.WeaponEquipped.fire(slotType);
	}

	unequip(): void {
		if (!this.currentWeapon) return;

		this.currentWeapon.unequip();

		this.currentWeapon.instance.Parent = this.backpack;
		if (this.toolJoint) this.toolJoint.Part1 = undefined;

		this.currentWeapon = undefined;
	}

	dropCurrentWeapon(): void {
		if (!this.currentWeapon) return;

		const weapon = this.currentWeapon;
		this.unequip();

		this.removeWeapon(weapon.attributes.SlotType);

		Events.DropWeapon(weapon.attributes.SlotType);
	}

	getCurrentWeapon(): WeaponClientComponent | undefined {
		return this.currentWeapon;
	}

	async waitForViewmodel(): Promise<Viewmodel> {
		if (this.viewmodel) return this.viewmodel;
		return new Promise((resolve, reject) => {
			this.viewmodelPromises.push({ resolve, reject });
		});
	}

	private setupViewmodel(): void {
		try {
			this.viewmodel = Viewmodel.create(this.instance.HumanoidRootPart, this.instance.Humanoid);
			this.viewmodel.instance.Parent = this.cameraController.camera;

			this.toolJoint = this.instance.Torso.ToolJoint;
			this.toolJoint.Part0 = this.viewmodel.instance.Torso;
			this.toolJoint.Parent = this.viewmodel.instance.Torso;

			for (const promise of this.viewmodelPromises) {
				promise.resolve(this.viewmodel);
			}
		} catch (err) {
			for (const promise of this.viewmodelPromises) {
				promise.reject(err);
			}

			warn(`Failed to create viewmodel: ${err}`);
		}
		this.viewmodelPromises = [];
	}

	private addWeapon(weapon: WeaponClientComponent): void {
		const slotType = weapon.attributes.SlotType;
		if (this.weapons.get(slotType) !== undefined) throw `More than one ${slotType} weapon found`;

		this.weapons.set(slotType, weapon);
	}

	private removeWeapon(slotType: SlotType): void {
		if (this.weapons.get(slotType) === undefined) return;

		const weapon = this.weapons.get(slotType);
		if (weapon) this.weapons.delete(slotType);
	}

	private fetchDependencies(): void {
		try {
			const backpack = Players.LocalPlayer.FindFirstChildOfClass("Backpack");
			if (!backpack) throw "Backpack not found";
			this.backpack = backpack;

			for (const child of backpack.GetChildren()) {
				try {
					this.addWeapon(
						getSingleComponent(this.components, WeaponClientComponent, child, "WeaponClientComponent"),
					);
				} catch (err) {
					warn(`Failed to add weapon from ${child.Name} in Backpack: ${err}`);
				}
			}
		} catch (err) {
			warn(`Failed to fetch dependencies: ${err}`);
		}
	}
}

export default WeaponCharacterComponent;
