import { Networking } from "@flamework/networking";
import { ProjectileRecord } from "shared/types/projectiles";
import { HitscanFirearmInstance, ProjectileFirearmInstance, SlotType } from "shared/types/weapons";
import { R6CharacterInstance } from "./types/characters";

export const CHARACTER_TILT_SEND_RATE = 1 / 10;

interface ClientToServerEvents {
	ResetCharacter(): void;

	UpdateCharacterTilt: Networking.Unreliable<(angle: number) => void>;

	WeaponEquipped(slotType: SlotType): void;
	DropWeapon(slotType: SlotType): void;

	FireHitscan(origin: Vector3, direction: Vector3, hitPart?: BasePart, hitPosition?: Vector3): void;
	FireHitscanCluster(origin: Vector3, pelletData: [Vector3, BasePart | undefined, Vector3 | undefined][]): void;

	FireProjectile(origin: Vector3, direction: Vector3, timestamp: number): void;
	RegisterProjectileHit(hitPart: BasePart, hitTimestamp: number, firedTimestamp: number): void;
}

interface ServerToClientEvents {
	CharacterTiltChanged: Networking.Unreliable<(character: Model, angle?: number) => void>;

	HitscanFired: Networking.Unreliable<(firearmInstance: HitscanFirearmInstance, endPosition: Vector3) => void>;
	HitscanClusterFired: Networking.Unreliable<
		(firearmInstance: HitscanFirearmInstance, endPositions: Vector3[]) => void
	>;

	ProjectileFired: Networking.Unreliable<
		(firearmInstance: ProjectileFirearmInstance, projectileRecord: ProjectileRecord) => void
	>;
}

interface ClientToServerFunctions {}

interface ServerToClientFunctions {}

export const GlobalEvents = Networking.createEvent<ClientToServerEvents, ServerToClientEvents>();
export const GlobalFunctions = Networking.createFunction<ClientToServerFunctions, ServerToClientFunctions>();
