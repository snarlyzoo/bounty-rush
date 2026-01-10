import { Component, Components } from "@flamework/components";
import { OnRender, OnStart } from "@flamework/core";
import Object from "@rbxts/object-utils";
import { Players, RunService } from "@rbxts/services";
import { Viewmodel } from "client/classes/weapons";
import CameraController from "client/controllers/CameraController";
import { Events } from "client/network";
import DisposableComponent from "shared/components/DisposableComponent";
import { SlotType, WeaponCharacterInstance } from "shared/types/weapons";
import WeaponComponent from "./WeaponComponent";

@Component()
class WeaponCharacterComponent extends DisposableComponent<{}, WeaponCharacterInstance> implements OnStart, OnRender {
	constructor(private components: Components, private cameraController: CameraController) {
		super();
	}

	public viewmodel: Viewmodel | undefined;
	private viewmodelPromises: Array<{
		resolve: (viewmodel: Viewmodel) => void;
		reject: (reason?: unknown) => void;
	}> = [];

	private toolJoint: Motor6D | undefined;

	private backpack: Backpack | undefined;

	private weapons: Partial<Record<SlotType, WeaponComponent>> = {};
	private currentWeapon: WeaponComponent | undefined;

	onStart(): void {
		this.setupViewmodel();

		this.fetchDependencies();

		Object.values(SlotType).forEach((slotType) => {
			if (this.weapons[slotType] !== undefined) this.equip(slotType);
		});

		this.janitor.Add(() => {
			this.unequip();
			this.viewmodel?.destroy();
		});
	}

	onRender(dt: number): void {
		this.viewmodel?.update(this.cameraController.camera.CFrame);

		if (this.currentWeapon)
			this.currentWeapon.instance
				.GetDescendants()
				.filter((descendant) => descendant.IsA("BasePart"))
				.forEach((part) => {
					part.CastShadow = false;
					part.LocalTransparencyModifier = 0;
				});
	}

	equip(slotType: SlotType): void {
		const weapon = this.weapons[slotType];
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

		this.weapons[weapon.attributes.SlotType] = undefined;

		Events.DropWeapon(weapon.attributes.SlotType);
	}

	getCurrentWeapon(): WeaponComponent | undefined {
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

			this.toolJoint = this.instance.UpperTorso.ToolJoint;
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

	private fetchDependencies(): void {
		try {
			const backpack = Players.LocalPlayer.FindFirstChildOfClass("Backpack");
			if (!backpack) throw "Backpack not found";
			this.backpack = backpack;

			const getWeaponComponent = (child: Instance): WeaponComponent => {
				const weaponComponents = this.components.getComponents<WeaponComponent>(child);
				if (weaponComponents.size() === 0) throw "WeaponComponent not found";
				if (weaponComponents.size() > 1) throw "More than one WeaponComponent found";
				return weaponComponents[0];
			};

			for (const child of backpack.GetChildren()) {
				try {
					const weapon = getWeaponComponent(child);
					if (this.weapons[weapon.attributes.SlotType] !== undefined)
						throw `More than one ${weapon.attributes.SlotType} weapon found`;

					this.weapons[weapon.attributes.SlotType] = weapon;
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
