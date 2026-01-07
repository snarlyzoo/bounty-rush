import { Simulation } from "shared/classes/projectiles";

const actor = script.Parent as Actor;
actor.BindToMessage("Initialize", (folder: Folder) => {
	new Simulation(actor, folder);
});
