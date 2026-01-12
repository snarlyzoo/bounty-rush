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
		Events.DropWeapon.connect((player, slotType) => this.onDropWeapon(player, slotType));

		Events.FireHitscan.connect((...args) => this.onFireHitscan(...args));
		Events.FireHitscanCluster.connect((...args) => this.onFireHitscanCluster(...args));

		Events.FireProjectile.connect((...args) => this.onFireProjectile(...args));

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

	private onDropWeapon(player: Player, slotType: SlotType): void {}

	private onFireHitscan(player: Player, origin: Vector3, direction: Vector3, raycastResult?: RaycastResult): void {
		try {
			this.useGamePlayer(player, (gamePlayer) => gamePlayer.fireHitscan(origin, direction, raycastResult));
		} catch (err) {
			warn(`Failed to fire hitscan for ${player.Name}: ${err}`);
		}
	}

	private onFireHitscanCluster(
		player: Player,
		origin: Vector3,
		directions: Vector3[],
		raycastResults: (RaycastResult | false)[],
	): void {
		try {
			this.useGamePlayer(player, (gamePlayer) =>
				gamePlayer.fireHitscanCluster(origin, directions, raycastResults),
			);
		} catch (err) {
			warn(`Failed to fire hitscan cluster for ${player.Name}: ${err}`);
		}
	}

	private onFireProjectile(player: Player, origin: Vector3, direction: Vector3, timestamp: number): void {
		try {
			this.useGamePlayer(player, (gamePlayer) => gamePlayer.fireProjectile(origin, direction, timestamp));
		} catch (err) {
			warn(`Failed to fire projectile for ${player.Name}: ${err}`);
		}
	}
}

export default RemoteHandler;
