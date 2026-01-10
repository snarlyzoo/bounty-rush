import { OnStart, Service } from "@flamework/core";
import { Events } from "server/network";
import PlayerRegistry from "./PlayerRegistry";
import { SlotType } from "shared/types/weapons";
import GamePlayerComponent from "server/components/GamePlayerComponent";

@Service()
class RemoteHandler implements OnStart {
	constructor(private playerRegistry: PlayerRegistry) {}

	onStart(): void {
		Events.ResetCharacter.connect((player) => this.onResetCharacter(player));

		Events.UpdateCharacterTilt.connect((player, angle) => this.onUpdateCharacterTilt(player, angle));

		Events.WeaponEquipped.connect((player, slotType) => this.onWeaponEquipped(player, slotType));

		Events.FireHitscan.connect((...args) => this.onFireHitscan(...args));

		print("RemoteHandler started");
	}

	private useGamePlayer<U = void>(player: Player, callback: (gamePlayer: GamePlayerComponent) => U): U {
		const gamePlayer = this.playerRegistry.getGamePlayer(player);
		if (!gamePlayer) throw "GamePlayerComponent not found";
		return callback(gamePlayer);
	}

	private onResetCharacter(player: Player): void {
		try {
			this.useGamePlayer(player, (gamePlayer) => gamePlayer.resetCharacter());
		} catch (err) {
			warn(`Failed to reset character for ${player.Name}: ${err}`);
		}
	}

	private onUpdateCharacterTilt(player: Player, angle: number): void {
		try {
			this.useGamePlayer(player, (gamePlayer) => gamePlayer.updateTilt(angle));
		} catch (err) {
			warn(`Failed to update character tilt for ${player.Name}: ${err}`);
		}
	}

	private onWeaponEquipped(player: Player, slotType: SlotType): void {
		try {
			this.useGamePlayer(player, (gamePlayer) => gamePlayer.equip(slotType));
		} catch (err) {
			warn(`Failed to equip weapon for ${player.Name}: ${err}`);
		}
	}

	private onFireHitscan(player: Player, origin: Vector3, direction: Vector3, raycastResult?: RaycastResult): void {}
}

export default RemoteHandler;
