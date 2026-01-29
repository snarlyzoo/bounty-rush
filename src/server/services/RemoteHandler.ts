import { OnStart, Service } from "@flamework/core";
import { Events } from "server/network";
import PlayerRegistry from "./PlayerRegistry";
import { SlotType } from "shared/types/weapons";
import GamePlayerComponent from "server/components/GamePlayerComponent";

@Service()
class RemoteHandler implements OnStart {
	constructor(private readonly playerRegistry: PlayerRegistry) {}

	onStart(): void {
		Events.ResetCharacter.connect((player) => this.onResetCharacter(player));

		Events.UpdateCharacterTilt.connect((player, angle) => this.onUpdateCharacterTilt(player, angle));

		Events.WeaponEquipped.connect((player, slotType) => this.onWeaponEquipped(player, slotType));
		Events.DropWeapon.connect((player, slotType) => this.onDropWeapon(player, slotType));

		Events.FireHitscan.connect((...args) => this.onFireHitscan(...args));
		Events.FireHitscanCluster.connect((...args) => this.onFireHitscanCluster(...args));

		Events.FireProjectile.connect((...args) => this.onFireProjectile(...args));
		Events.RegisterProjectileHit.connect((...args) => this.onRegisterProjectileHit(...args));

		Events.ReloadFirearm.connect((player) => this.onReloadFirearm(player));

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

	private onFireHitscan(
		player: Player,
		origin: Vector3,
		direction: Vector3,
		hitPart?: BasePart,
		hitPosition?: Vector3,
	): void {
		try {
			this.useGamePlayer(player, (gamePlayer) => gamePlayer.fireHitscan(origin, direction, hitPart, hitPosition));
		} catch (err) {
			warn(`Failed to fire hitscan for ${player.Name}: ${err}`);
		}
	}

	private onFireHitscanCluster(
		player: Player,
		origin: Vector3,
		pelletData: [Vector3, BasePart | undefined, Vector3 | undefined][],
	): void {
		try {
			this.useGamePlayer(player, (gamePlayer) => gamePlayer.fireHitscanCluster(origin, pelletData));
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

	private onRegisterProjectileHit(
		player: Player,
		hitPart: BasePart,
		hitTimestamp: number,
		firedTimestamp: number,
	): void {
		try {
			this.useGamePlayer(player, (gamePlayer) =>
				gamePlayer.registerProjectileHit(hitPart, hitTimestamp, firedTimestamp),
			);
		} catch (err) {
			warn(`Failed to register projectile hit for ${player.Name}: ${err}`);
		}
	}

	private onReloadFirearm(player: Player): void {
		try {
			this.useGamePlayer(player, (gamePlayer) => gamePlayer.reloadFirearm());
		} catch (err) {
			warn(`Failed to reload firearm for ${player.Name}: ${err}`);
		}
	}
}

export default RemoteHandler;
