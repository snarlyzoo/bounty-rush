import { Controller, OnStart } from "@flamework/core";
import { ReplicatedFirst, Workspace } from "@rbxts/services";
import { PriorityQueue } from "shared/classes/queues";
import { Config } from "shared/constants/projectiles";
import { ProjectileModifier } from "shared/types/projectiles";

@Controller()
class ProjectileCaster implements OnStart {
	private actorFolder = new Instance("Folder");
	private projectileFolder = new Instance("Folder");

	private actorQueue = new PriorityQueue<Actor>(
		(a, b) => (a.GetAttribute("Tasks") as number) - (b.GetAttribute("Tasks") as number),
	);

	onStart(): void {
		try {
			this.setupFolders();
			this.setupActors();
			task.defer(() => this.initializeActors());
		} catch (err) {
			warn(`Failed to initialize ProjectileCaster: ${err}`);
		}
	}

	castProjectile(
		origin: Vector3,
		direction: Vector3,
		raycastParams: RaycastParams,
		projectileModifier?: ProjectileModifier,
	): void {
		const actor = this.actorQueue.dequeue();
		if (!actor) {
			warn("No available actors to cast projectile");
			return;
		}
		actor.SendMessage("CastProjectile", origin, direction, raycastParams, projectileModifier);
		this.actorQueue.enqueue(actor);
	}

	private setupFolders(): void {
		this.actorFolder.Name = "PROJECTILE_CASTER_ACTORS";
		this.actorFolder.Parent = ReplicatedFirst;

		this.projectileFolder.Name = "PROJECTILE_CASTER_VISUALS";
		this.projectileFolder.Parent = Workspace;
	}

	private setupActors(): void {
		const controllerPrefab = script.FindFirstChild("controller");
		if (!controllerPrefab || !controllerPrefab.IsA("LocalScript")) throw "Controller script not found";

		for (let i = 0; i < Config.THREAD_COUNT; i++) {
			const actor = new Instance("Actor");
			actor.Parent = this.actorFolder;

			const controller = controllerPrefab.Clone();
			controller.Disabled = false;
			controller.Parent = actor;

			actor.SetAttribute("Tasks", 0);
			this.actorQueue.enqueue(actor);
		}
	}

	private initializeActors(): void {
		const actors: Actor[] = [];
		for (let i = 0; i < Config.THREAD_COUNT; i++) {
			const actor = this.actorQueue.dequeue();
			if (!actor) throw `Failed to dequeue actor at index ${i}`;
			actor.SendMessage("Initialize", this.projectileFolder);
			actors.push(actor);
		}
		actors.forEach((actor) => this.actorQueue.enqueue(actor));
	}
}

export default ProjectileCaster;
