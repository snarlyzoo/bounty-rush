export enum SlotType {
	Primary = "Primary",
	Secondary = "Secondary",
}

export enum FireMode {
	Single = "Single",
	Burst = "Burst",
	Automatic = "Automatic",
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

export interface FirearmAttributes extends WeaponAttributes {
	FireMode: FireMode;
	RPM: number;
	Damage: number;
	AmmoCount: number;
	MagazineSize: number;
	ReloadTime: number;
}

export interface FirearmInstance extends WeaponInstance {
	Animations: Folder & {
		Character: Folder & FirearmAnimations;
		Viewmodel: Folder & FirearmAnimations;
	};
	Handle: BasePart & {
		Barrel: Attachment & FirearmVFX;
	};
}

export interface FirearmAnimations extends WeaponAnimations {
	Reload?: Animation;
}

export interface FirearmVFX {
	MuzzleFlash?: ParticleEmitter;
	Smoke?: ParticleEmitter;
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
