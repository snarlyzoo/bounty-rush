import { BaseComponent, Component, Components } from "@flamework/components";
import { OnStart } from "@flamework/core";
import { Players } from "@rbxts/services";
import { Events, ORIGIN_ERROR_TOLERANCE, PING_ERROR_TOLERANCE } from "server/network";
import { WeaponComponent } from "shared/components/weapons";
import { HitscanFirearmComponent, ProjectileFirearmComponent } from "shared/components/weapons/firearms";
import { ViewmodelConfig } from "shared/constants/characters";
import { ProjectileRecord } from "shared/types/projectiles";
import { SlotType } from "shared/types/weapons";
import { getSingleComponent } from "shared/utils/components";
import { calculateDistanceToSegment, calculatePosition } from "shared/utils/physics";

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

	private lastFirearmFireTick = os.clock();

	private projectileRecords = new Map<number, ProjectileRecord>();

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

	fireHitscan(origin: Vector3, direction: Vector3, raycastResult?: RaycastResult): void {
		if (!this.character) throw "Character not found";
		if (!this.isAlive) throw "Character is not alive";

		if (!this.currentWeapon || !(this.currentWeapon instanceof HitscanFirearmComponent))
			throw "HitscanFirearmComponent not found";
		const firearm = this.currentWeapon as HitscanFirearmComponent;

		const serverOrigin = this.character.GetPivot().Position.sub(new Vector3(0, ViewmodelConfig.CAMERA_OFFSET_Y, 0));
		if (origin.sub(serverOrigin).Magnitude > ORIGIN_ERROR_TOLERANCE) throw "Invalid origin position";

		if (direction === Vector3.zero) throw "Invalid direction vector";
		direction = direction.Unit;

		if (os.clock() - this.lastFirearmFireTick < 60 / firearm.attributes.RPM) throw "Firing too quickly";
		this.lastFirearmFireTick = os.clock();

		let endPosition = origin.add(direction.Unit.mul(firearm.attributes.HitscanRange));
		if (raycastResult) {
			const humanoid = raycastResult.Instance.Parent?.FindFirstChildOfClass("Humanoid");
			if (humanoid) {
				if (calculateDistanceToSegment(raycastResult.Position, origin, endPosition) > ORIGIN_ERROR_TOLERANCE)
					throw "Invalid hit position";

				humanoid.TakeDamage(firearm.attributes.Damage);

				print(
					`${this.instance.Name} hit ${humanoid.Parent?.Name} with ${firearm.instance.Name} for ${firearm.attributes.Damage} damage`,
				);
			}

			endPosition = raycastResult.Position;
		}

		Events.HitscanFired.except(this.instance, firearm.instance, endPosition);
	}

	fireHitscanCluster(origin: Vector3, directions: Vector3[], raycastResults: (RaycastResult | false)[]): void {
		if (!this.character) throw "Character not found";
		if (!this.isAlive) throw "Character is not alive";

		if (!this.currentWeapon || !(this.currentWeapon instanceof HitscanFirearmComponent))
			throw "HitscanFirearmComponent not found";
		const firearm = this.currentWeapon as HitscanFirearmComponent;

		const serverOrigin = this.character.GetPivot().Position.sub(new Vector3(0, ViewmodelConfig.CAMERA_OFFSET_Y, 0));
		if (origin.sub(serverOrigin).Magnitude > ORIGIN_ERROR_TOLERANCE) throw "Invalid origin position";

		directions.forEach((direction, index) => {
			if (direction === Vector3.zero) throw `Invalid direction vector at index ${index}`;
			directions[index] = direction.Unit;
		});

		if (os.clock() - this.lastFirearmFireTick < 60 / firearm.attributes.RPM) throw "Firing too quickly";
		this.lastFirearmFireTick = os.clock();

		const endPositions: Vector3[] = [];
		raycastResults.forEach((raycastResult, index) => {
			let endPosition = origin.add(directions[index].mul(firearm.attributes.HitscanRange));
			if (raycastResult) {
				const humanoid = raycastResult.Instance.Parent?.FindFirstChildOfClass("Humanoid");
				if (humanoid) {
					if (
						calculateDistanceToSegment(raycastResult.Position, origin, endPosition) > ORIGIN_ERROR_TOLERANCE
					)
						throw `Invalid hit position at index ${index}`;

					humanoid.TakeDamage(firearm.attributes.Damage);

					print(
						`${this.instance.Name} hit ${humanoid.Parent?.Name} with ${firearm.instance.Name} for ${firearm.attributes.Damage} damage`,
					);
				}

				endPosition = raycastResult.Position;
			}
			endPositions.push(endPosition);
		});

		Events.HitscanClusterFired.except(this.instance, firearm.instance, endPositions);
	}

	fireProjectile(origin: Vector3, direction: Vector3, timestamp: number): void {
		if (!this.character) throw "Character not found";
		if (!this.isAlive) throw "Character is not alive";

		if (!this.currentWeapon || !(this.currentWeapon instanceof ProjectileFirearmComponent))
			throw "ProjectileFirearmComponent not found";
		const firearm = this.currentWeapon as ProjectileFirearmComponent;

		const serverOrigin = this.character.GetPivot().Position.sub(new Vector3(0, ViewmodelConfig.CAMERA_OFFSET_Y, 0));
		if (origin.sub(serverOrigin).Magnitude > ORIGIN_ERROR_TOLERANCE) throw "Invalid origin position";

		if (direction === Vector3.zero) throw "Invalid direction vector";
		direction = direction.Unit;

		if (os.clock() - this.lastFirearmFireTick < 60 / firearm.attributes.RPM) throw "Firing too quickly";
		this.lastFirearmFireTick = os.clock();

		const projectileRecord: ProjectileRecord = {
			origin,
			velocity: direction.mul(firearm.attributes.ProjectileSpeed),
			acceleration: firearm.attributes.ProjectileAcceleration,
			lifetime: firearm.attributes.ProjectileLifetime,
			damage: firearm.attributes.Damage,
		};
		this.projectileRecords.set(timestamp, projectileRecord);
		task.delay(projectileRecord.lifetime + PING_ERROR_TOLERANCE, () => {
			this.projectileRecords.delete(timestamp);
		});

		Events.ProjectileFired.except(this.instance, firearm.instance, projectileRecord);
	}

	registerProjectileHit(hitPart: BasePart, hitTimestamp: number, firedTimestamp: number): void {
		const projectileRecord = this.projectileRecords.get(firedTimestamp);
		if (!projectileRecord) throw "ProjectileRecord not found";

		const deltaTime = hitTimestamp - firedTimestamp;
		if (deltaTime < 0 || deltaTime > projectileRecord.lifetime + PING_ERROR_TOLERANCE)
			throw "Invalid hit timestamp";

		const serverPosition = calculatePosition(
			projectileRecord.origin,
			projectileRecord.velocity,
			projectileRecord.acceleration,
			deltaTime,
		);
		const maxPositionError = math.max(hitPart.Size.X, hitPart.Size.Y, hitPart.Size.Z) / 2 + ORIGIN_ERROR_TOLERANCE;
		if (hitPart.Position.sub(serverPosition).Magnitude > maxPositionError) throw "Invalid hit position";

		const humanoid = hitPart.Parent?.FindFirstChildOfClass("Humanoid");
		if (!humanoid) throw "Humanoid not found";

		humanoid.TakeDamage(projectileRecord.damage);

		print(
			`${this.instance.Name} hit ${humanoid.Parent?.Name} with a projectile for ${projectileRecord.damage} damage`,
		);

		this.projectileRecords.delete(firedTimestamp);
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
		const weapons: WeaponsMap = {};
		for (const child of backpack.GetChildren()) {
			try {
				const weapon = getSingleComponent(this.components, WeaponComponent, child, "WeaponComponent");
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
		for (const child of character.GetChildren()) {
			if (child.IsA("Accessory")) {
				const handle = child.FindFirstChild("Handle");
				if (handle && handle.IsA("BasePart")) {
					handle.CanQuery = false;
				}
			}
		}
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
