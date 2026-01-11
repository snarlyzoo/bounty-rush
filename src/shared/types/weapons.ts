export enum SlotType {
	Primary = "Primary",
	Secondary = "Secondary",
}

export interface WeaponCharacterAttributes {
	Weapons: Partial<Record<SlotType, WeaponInstance>>;
	CurrentWeapon: WeaponInstance | undefined;
}

export interface WeaponCharacterInstance extends Model {
	HumanoidRootPart: BasePart;
	Humanoid: Humanoid & {
		Animator: Animator;
	};
	UpperTorso: BasePart & {
		ToolJoint: Motor6D;
	};
}

export interface ViewmodelInstance extends Model {
	Humanoid: Humanoid & {
		Animator: Animator;
	};
	Torso: BasePart;
}

export interface WeaponAttributes {
	SlotType: SlotType;
	TwoHanded: boolean;
}

export interface WeaponInstance extends Model {
	Animations: Folder & {
		Character: Folder & WeaponAnimations;
		Viewmodel: Folder & WeaponAnimations;
	};
	Handle: BasePart;
	CollisionPart: BasePart;
}

export interface WeaponAnimations {
	Idle: Animation;
	Equip?: Animation;
	Fire?: Animation;
}

export enum FireMode {
	Single = "Single",
	Burst = "Burst",
	Automatic = "Automatic",
}

export interface FirearmAttributes extends WeaponAttributes {
	FireMode: FireMode;
	RPM: number;
}

export interface FirearmInstance extends WeaponInstance {
	Handle: BasePart & {
		Barrel: Attachment & {
			Flash: ParticleEmitter;
			Smoke: ParticleEmitter;
		};
	};
}

export interface BurstFirearmAttributes extends FirearmAttributes {
	FireMode: FireMode.Burst;
	BurstCount: number;
	BurstRPM: number;
}

export interface HitscanFirearmAttributes extends FirearmAttributes {
	HitscanRange: number;
}

export interface HitscanFirearmInstance extends FirearmInstance {
	BeamPrefab: ObjectValue;
}

export interface ProjectileFirearmAttributes extends FirearmAttributes {
	ProjectileSpeed: number;
	ProjectileAcceleration: Vector3;
	ProjectileLifetime: number;
}

export interface ProjectileFirearmInstance extends FirearmInstance {
	ProjectilePrefab: ObjectValue;
}

export interface ShotgunAttributes extends HitscanFirearmAttributes {
	PelletCount: number;
	SpreadAngle: number;
	RecoilForce: number;
}
