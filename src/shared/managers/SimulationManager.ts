import { Modding, OnStart } from "@flamework/core";
import { RunService } from "@rbxts/services";
import { Manager, OnSimulation } from "shared/modding";

@Manager()
class SimulationManager implements OnStart {
	private listeners = new Set<OnSimulation>();

	onStart(): void {
		Modding.onListenerAdded<OnSimulation>((object) => this.listeners.add(object));
		Modding.onListenerRemoved<OnSimulation>((object) => this.listeners.delete(object));
		RunService.BindToSimulation((deltaTime) =>
			this.listeners.forEach((listener) => listener.onSimulation(deltaTime)),
		);

		print("SimulationManager started");
	}
}

export default SimulationManager;
