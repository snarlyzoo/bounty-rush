import { Components } from "@flamework/components";
import { OnStart, Service } from "@flamework/core";
import { Players, StarterPlayer } from "@rbxts/services";
import GamePlayerComponent from "server/components/GamePlayerComponent";

@Service()
class PlayerRegistry implements OnStart {
	constructor(private readonly components: Components) {}

	private gamePlayers = new Map<number, GamePlayerComponent>();

	onStart(): void {
		Players.CharacterAutoLoads = false;
		StarterPlayer.EnableMouseLockOption = false;

		Players.PlayerAdded.Connect((player) => this.onPlayerAdded(player));
		Players.PlayerRemoving.Connect((player) => this.onPlayerRemoving(player));

		print("PlayerRegistry started");
	}

	getGamePlayer(player: Player): GamePlayerComponent | undefined {
		return this.gamePlayers.get(player.UserId);
	}

	private onPlayerAdded(player: Player): void {
		this.gamePlayers.set(player.UserId, this.components.addComponent<GamePlayerComponent>(player));
	}

	private onPlayerRemoving(player: Player): void {
		this.components.removeComponent<GamePlayerComponent>(player);
		this.gamePlayers.delete(player.UserId);
	}
}

export default PlayerRegistry;
