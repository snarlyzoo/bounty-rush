import { BaseComponent, Component, Components } from "@flamework/components";
import { OnStart } from "@flamework/core";
import { Players } from "@rbxts/services";
import WeaponComponent from "server/components/weapons/WeaponComponent";
import { Events } from "server/network";
import { SlotType } from "shared/types/weapons";

type WeaponsMap = Partial<Record<SlotType, WeaponComponent>>;

@Component()
class GamePlayerComponent extends BaseComponent<{}, Player> implements OnStart {
	constructor(private components: Components) {
		super();
	}

	private backpack: Backpack | undefined;

	private character: Model | undefined;
	private humanoid: Humanoid | undefined;
	private toolJoint: Motor6D | undefined;

	private isAlive: boolean = false;

	private weapons: WeaponsMap = {};
	private currentWeapon: WeaponComponent | undefined;

	onStart(): void {
		this.instance.CharacterAdded.Connect((character) => this.onCharacterAdded(character));
		this.instance.CharacterAppearanceLoaded.Connect((character) => this.onCharacterAppearanceLoaded(character));
		this.instance.CharacterRemoving.Connect(() => this.onCharacterRemoving());
	}

	equip(slotType: SlotType): void {
		if (!this.character) throw "Character not found";
		if (!this.toolJoint) throw "ToolJoint not found";
		if (!this.isAlive) throw "Character is not alive";

		const weapon = this.weapons[slotType];
		if (weapon === undefined) throw `${slotType} weapon not found`;

		this.unequip();

		this.currentWeapon = weapon;

		this.toolJoint.Part1 = weapon.instance.Handle;
		weapon.instance.Parent = this.character;

		this.updateTilt();
	}

	unequip(): void {
		if (!this.currentWeapon) return;

		this.currentWeapon.instance.Parent = this.backpack;
		this.currentWeapon = undefined;
	}

	updateTilt(angle?: number): void {
		if (!this.character) return;
		if (!this.isAlive) return;

		Events.CharacterTiltChanged.except(this.instance, this.character, angle);
	}

	resetCharacter(): void {
		if (this.isAlive && this.humanoid) this.humanoid.TakeDamage(this.humanoid.MaxHealth);
	}

	private createControllerManager(character: Model, rootPart: BasePart, humanoid: Humanoid): ControllerManager {
		const controllerManager = new Instance("ControllerManager");

		this.createAirController(controllerManager);
		this.createGroundController(controllerManager, humanoid.HipHeight);

		controllerManager.GroundSensor = this.createGroundSensor(rootPart);
		this.createWallSensor(rootPart);

		controllerManager.RootPart = rootPart;
		controllerManager.Parent = character;
		return controllerManager;
	}

	private createAirController(parent: ControllerManager): AirController {
		const airController = new Instance("AirController");
		airController.BalanceRigidityEnabled = true;
		airController.MaintainLinearMomentum = true;
		airController.MaintainAngularMomentum = false;
		airController.Parent = parent;
		return airController;
	}

	private createGroundController(parent: ControllerManager, groundOffset: number): GroundController {
		const groundController = new Instance("GroundController");
		groundController.BalanceRigidityEnabled = true;
		groundController.GroundOffset = groundOffset;
		groundController.Parent = parent;
		return groundController;
	}

	private createGroundSensor(parent: BasePart): ControllerPartSensor {
		const groundSensor = new Instance("ControllerPartSensor");
		groundSensor.Name = "GroundSensor";
		groundSensor.SensorMode = Enum.SensorMode.Floor;
		groundSensor.UpdateType = Enum.SensorUpdateType.Manual;
		groundSensor.Parent = parent;
		return groundSensor;
	}

	private createWallSensor(parent: BasePart): ControllerPartSensor {
		const wallSensor = new Instance("ControllerPartSensor");
		wallSensor.Name = "WallSensor";
		wallSensor.SensorMode = Enum.SensorMode.Ladder;
		wallSensor.UpdateType = Enum.SensorUpdateType.Manual;
		wallSensor.Parent = parent;
		return wallSensor;
	}

	private createToolJoint(character: Model): Motor6D {
		const upperTorso = character.FindFirstChild("UpperTorso");
		if (!upperTorso || !upperTorso.IsA("BasePart")) throw "UpperTorso not found";

		const toolJoint = new Instance("Motor6D");
		toolJoint.Name = "ToolJoint";
		toolJoint.Part0 = upperTorso;
		toolJoint.Parent = upperTorso;
		return toolJoint;
	}

	private getWeaponsFromBackpack(backpack: Backpack): WeaponsMap {
		const getWeaponComponent = (child: Instance): WeaponComponent => {
			const weaponComponents = this.components.getComponents<WeaponComponent>(child);
			if (weaponComponents.size() === 0) throw "WeaponComponent not found";
			if (weaponComponents.size() > 1) throw "More than one WeaponComponent found";
			return weaponComponents[0];
		};

		const weapons: WeaponsMap = {};
		for (const child of backpack.GetChildren()) {
			try {
				const weapon = getWeaponComponent(child);
				if (weapons[weapon.attributes.SlotType] !== undefined)
					throw `More than one ${weapon.attributes.SlotType} weapon found`;
				weapons[weapon.attributes.SlotType] = weapon;
			} catch (err) {
				warn(`Failed to add weapon from ${child.Name} in Backpack of ${this.instance.Name}: ${err}`);
			}
		}
		return weapons;
	}

	private onCharacterAdded(character: Model): void {
		try {
			const rootPart = character.WaitForChild("HumanoidRootPart");
			if (!rootPart || !rootPart.IsA("BasePart")) throw "HumanoidRootPart not found";

			const backpack = this.instance.FindFirstChildOfClass("Backpack");
			if (!backpack) throw "Backpack not found";

			const humanoid = character.WaitForChild("Humanoid");
			if (!humanoid || !humanoid.IsA("Humanoid")) throw "Humanoid not found";

			this.backpack = backpack;

			this.character = character;
			this.humanoid = humanoid;
			this.toolJoint = this.createToolJoint(character);

			humanoid.EvaluateStateMachine = false;
			this.createControllerManager(character, rootPart, humanoid);

			this.weapons = this.getWeaponsFromBackpack(backpack);

			humanoid.HealthChanged.Connect((health) => {
				if (health <= 0) humanoid.ChangeState(Enum.HumanoidStateType.Dead);
			});
			character.DescendantRemoving.Connect((descendant) => {
				if (descendant === rootPart) humanoid.TakeDamage(humanoid.Health);
			});
			humanoid.Died.Connect(() => this.onHumanoidDied());

			this.isAlive = true;
		} catch (err) {
			warn(`Failed to set up character for ${this.instance.Name}: ${err}`);
		}
	}

	private onCharacterAppearanceLoaded(character: Model): void {
		character.GetChildren().forEach((child) => {
			if (child.IsA("Accessory")) {
				const handle = child.FindFirstChild("Handle");
				if (handle && handle.IsA("BasePart")) {
					handle.CanQuery = false;
				}
			}
		});
	}

	private onCharacterRemoving(): void {
		if (this.isAlive) this.onHumanoidDied();

		this.backpack = undefined;

		this.character = undefined;
		this.humanoid = undefined;

		this.weapons = {};
		this.currentWeapon = undefined;
	}

	private onHumanoidDied(): void {
		this.isAlive = false;

		task.delay(Players.RespawnTime, () => this.instance.LoadCharacter());

		print(`${this.instance.Name} has died`);
	}
}

export default GamePlayerComponent;
