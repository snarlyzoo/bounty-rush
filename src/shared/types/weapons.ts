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
	Equip: Animation;
}

export interface FirearmAttributes extends WeaponAttributes {
	Automatic: boolean;
}

export interface FirearmInstance extends WeaponInstance {
	Handle: BasePart & {
		Barrel: Attachment;
	};
}
