import { Networking } from "@flamework/networking";
import { Players, Workspace } from "@rbxts/services";
import { GlobalEvents, GlobalFunctions, CHARACTER_TILT_SEND_RATE } from "shared/network";

export const RATE_LIMIT_TOLERANCE = 0.02;
export const PING_ERROR_TOLERANCE = 0.05;

export const ORIGIN_ERROR_TOLERANCE = 4;

function limitEventRate<I extends Array<unknown>>(maxRate: number): Networking.EventMiddleware<I> {
	const playerTimestampsMap: Map<number, Map<string, number>> = new Map();
	Players.PlayerRemoving.Connect((player) => playerTimestampsMap.delete(player.UserId));

	return (processNext, event) => {
		return (player, ...args) => {
			if (!player) return;

			let eventTimestamps = playerTimestampsMap.get(player.UserId);
			if (!eventTimestamps) {
				eventTimestamps = new Map();
				playerTimestampsMap.set(player.UserId, eventTimestamps);
			}

			const now = tick();
			if (now - (eventTimestamps.get(event.name) ?? 0) >= maxRate - RATE_LIMIT_TOLERANCE) {
				eventTimestamps.set(event.name, now);
				processNext(player, ...args);
			} else {
				warn(`${player.Name} exceeded rate limit for ${event.name} event`);
			}
		};
	};
}

function validateEventTimestamp<I extends Array<unknown>>(argIndex: number): Networking.EventMiddleware<I> {
	return (processNext, event) => {
		return (player, ...args) => {
			if (!player) return;

			const timestamp = args[argIndex] as number;
			const serverTimestamp = Workspace.GetServerTimeNow();
			if (
				timestamp > serverTimestamp ||
				serverTimestamp - timestamp > player.GetNetworkPing() + PING_ERROR_TOLERANCE
			) {
				warn(`${player.Name} sent an invalid timestamp for ${event.name} event`);
				return;
			}

			processNext(player, ...args);
		};
	};
}

export const Events = GlobalEvents.createServer({
	middleware: {
		UpdateCharacterTilt: [limitEventRate(CHARACTER_TILT_SEND_RATE)],

		FireProjectile: [validateEventTimestamp(2)],
		RegisterProjectileHit: [validateEventTimestamp(1)],
	},
});
export const Functions = GlobalFunctions.createServer({});
