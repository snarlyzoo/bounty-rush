import { Components } from "@flamework/components";
import { OnStart, Service } from "@flamework/core";
import { Players, StarterPlayer } from "@rbxts/services";
import GamePlayerComponent from "server/components/GamePlayerComponent";

@Service()
class PlayerService implements OnStart {
	constructor(private readonly components: Components) {}

	onStart() {
		StarterPlayer.EnableMouseLockOption = false;

		Players.PlayerAdded.Connect((player) => this.components.addComponent<GamePlayerComponent>(player));
		Players.PlayerRemoving.Connect((player) => this.components.removeComponent<GamePlayerComponent>(player));

		print("PlayerService started");
	}
}

export default PlayerService;
