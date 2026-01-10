import { Networking } from "@flamework/networking";
import { ProjectileRecord } from "./types/projectiles";
import { SlotType } from "./types/weapons";

interface ClientToServerEvents {
	ResetCharacter(): void;

	UpdateCharacterTilt: Networking.Unreliable<(angle: number) => void>;

	WeaponEquipped(slotType: SlotType): void;
	DropWeapon(slotType: SlotType): void;

	FireHitscan(origin: Vector3, direction: Vector3, raycastResult?: RaycastResult): void;

	FireProjectile(origin: Vector3, direction: Vector3): void;
}

interface ServerToClientEvents {
	CharacterTiltChanged: Networking.Unreliable<(character: Model, angle?: number) => void>;

	ProjectileFired: Networking.Unreliable<
		(caster: Player, projectileRecord: ProjectileRecord, prefab: PVInstance) => void
	>;
}

interface ClientToServerFunctions {}

interface ServerToClientFunctions {}

export const GlobalEvents = Networking.createEvent<ClientToServerEvents, ServerToClientEvents>();
export const GlobalFunctions = Networking.createFunction<ClientToServerFunctions, ServerToClientFunctions>();
