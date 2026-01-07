import { Networking } from "@flamework/networking";
import { Players } from "@rbxts/services";
import { TiltCharacters } from "shared/constants/movement";
import { GlobalEvents, GlobalFunctions } from "shared/network";

const RATE_LIMIT_TOLERANCE = 0.02;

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

export const Events = GlobalEvents.createServer({
	middleware: {
		UpdateCharacterTilt: [limitEventRate(TiltCharacters.UPDATE_SEND_RATE)],
	},
});
export const Functions = GlobalFunctions.createServer({});
