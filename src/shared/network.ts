import { Networking } from "@flamework/networking";
import { SlotType } from "./types/weapons";

interface ClientToServerEvents {
	ResetCharacter(): void;

	UpdateCharacterTilt: Networking.Unreliable<(angle: number) => void>;

	WeaponEquipped(slotType: SlotType): void;
	DropWeapon(slotType: SlotType): void;
}

interface ServerToClientEvents {
	CharacterTiltChanged: Networking.Unreliable<(character: Model, angle?: number) => void>;
}

interface ClientToServerFunctions {}

interface ServerToClientFunctions {}

export const GlobalEvents = Networking.createEvent<ClientToServerEvents, ServerToClientEvents>();
export const GlobalFunctions = Networking.createFunction<ClientToServerFunctions, ServerToClientFunctions>();
