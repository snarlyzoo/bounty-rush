//!native
import { RunService, Workspace } from "@rbxts/services";
import { Queue } from "shared/classes/queues";
import { Config, DEFAULT_PROJECTILE_MODIFIER } from "shared/constants/projectiles";
import { Projectile, ProjectileModifier } from "shared/types/projectiles";
import { calculatePosition, calculateVelocity } from "shared/utils/physics";

class Simulation {
	private queue = new Queue<Projectile>();

	private frameStartTick = 0;

	constructor(private readonly actor: Actor, private readonly folder: Folder) {
		this.actor.BindToMessage("CastProjectile", (origin, direction, raycastParams, projectileModifier) =>
			this.onCastProjectile(origin, direction, raycastParams, projectileModifier),
		);

		RunService.PreSimulation.Connect(() => this.onPreSimulation());
		RunService.PostSimulation.Connect((deltaTimeSim) => this.onPostSimulation(deltaTimeSim));
		RunService.PreRender.ConnectParallel(() => this.onPreRender());
	}

	private incrementTasks(value: number): void {
		this.actor.SetAttribute("Tasks", (this.actor.GetAttribute("Tasks") as number) + value);
	}

	private processProjectile(
		projectile: Projectile,
		impacted: Map<Projectile, RaycastResult>,
		destroyed: Set<Projectile>,
	): void {
		const tick = os.clock();
		const deltaTime = tick - projectile.lastTick;
		const nextPosition = calculatePosition(
			projectile.position,
			projectile.velocity,
			projectile.acceleration,
			deltaTime,
		);

		const raycastResult = Workspace.Raycast(
			projectile.position,
			nextPosition.sub(projectile.position),
			projectile.raycastParams,
		);
		if (raycastResult) {
			impacted.set(projectile, raycastResult);
			destroyed.add(projectile);
			return;
		}

		if (tick - projectile.startTick >= projectile.lifetime) {
			destroyed.add(projectile);
			return;
		}

		projectile.position = nextPosition;
		projectile.velocity = calculateVelocity(projectile.velocity, projectile.acceleration, deltaTime);
		projectile.lastTick = tick;

		this.queue.enqueue(projectile);
	}

	private calculateVisualPosition(projectile: Projectile): Vector3 {
		if (!projectile.barrelOrigin || projectile.converged) return projectile.position;

		const distanceTraveled = projectile.position.sub(projectile.origin).Magnitude;
		const covergenceFactor = math.clamp(1 - distanceTraveled / Config.COVERGENCE_DISTANCE, 0, 1);
		if (covergenceFactor <= 0) {
			projectile.converged = true;
			return projectile.position;
		}
		return projectile.position.add(projectile.barrelOrigin.sub(projectile.position).mul(covergenceFactor));
	}

	private handleImpactedProjectiles(impacted: Map<Projectile, RaycastResult>): void {
		impacted.forEach((raycastResult, projectile) => {
			if (projectile.onImpact) projectile.onImpact.Fire(raycastResult, ...(projectile.onImpactArgs ?? []));
		});
	}

	private cleanupDestroyedProjectiles(destroyed: Set<Projectile>): void {
		for (const projectile of destroyed) {
			if (projectile.pvInstance) projectile.pvInstance.Destroy();
			this.incrementTasks(-1);
		}
	}

	private onCastProjectile(
		origin: Vector3,
		direction: Vector3,
		raycastParams: RaycastParams,
		projectileModifier?: ProjectileModifier,
	): void {
		const { speed, acceleration, lifetime } = {
			...DEFAULT_PROJECTILE_MODIFIER,
			...projectileModifier,
		};

		const tick = os.clock();
		const projectile: Projectile = {
			origin,
			position: origin,
			velocity: direction.Unit.mul(speed),
			acceleration,
			raycastParams,
			lifetime,
			startTick: tick,
			lastTick: tick,
		};

		if (projectileModifier?.pvInstance) {
			projectile.pvInstance = projectileModifier.pvInstance;
			projectile.pvInstance.Parent = this.folder;
		}
		if (projectileModifier?.barrelOrigin) {
			projectile.barrelOrigin = projectileModifier.barrelOrigin;
			projectile.converged = false;
		}
		if (projectileModifier?.onImpact) projectile.onImpact = projectileModifier.onImpact;
		if (projectileModifier?.onImpactArgs) projectile.onImpactArgs = projectileModifier.onImpactArgs;

		this.queue.enqueue(projectile);
		this.incrementTasks(1);
	}

	private onPreSimulation(): void {
		this.frameStartTick = os.clock();
	}

	private onPostSimulation(deltaTimeSim: number): void {
		debug.profilebegin("ProjectileCaster onPostSimulation");

		const tick = os.clock();
		const maxSimulationTime = (deltaTimeSim - (tick - this.frameStartTick)) * Config.MAX_SIMULATION_TIME_FACTOR;

		const impacted = new Map<Projectile, RaycastResult>();
		const destroyed = new Set<Projectile>();
		for (let i = 0; i < this.queue.size(); i++) {
			if (os.clock() - tick > maxSimulationTime) {
				warn("Projectile simulation time exceeded, deferring remaining projectiles to next frame");
				break;
			}
			const projectile = this.queue.dequeue();
			if (!projectile) {
				warn("Failed to dequeue projectile during PostSimulation");
				continue;
			}
			this.processProjectile(projectile, impacted, destroyed);
		}

		debug.profileend();

		task.synchronize();

		this.handleImpactedProjectiles(impacted);
		this.cleanupDestroyedProjectiles(destroyed);
	}

	private onPreRender(): void {
		debug.profilebegin("ProjectileCaster onPreRender");

		const parts: BasePart[] = [];
		const cframes: CFrame[] = [];
		for (let i = 0; i < this.queue.size(); i++) {
			const projectile = this.queue.dequeue();
			if (!projectile) {
				warn("Failed to dequeue projectile during PreRender");
				continue;
			}

			const pvInstance = projectile.pvInstance;
			if (!pvInstance) continue;

			const cframe = CFrame.lookAt(
				this.calculateVisualPosition(projectile),
				projectile.position.add(projectile.velocity),
			);
			if (pvInstance.IsA("BasePart")) {
				parts.push(pvInstance);
				cframes.push(cframe);
			} else {
				pvInstance.PivotTo(cframe);
			}

			this.queue.enqueue(projectile);
		}

		debug.profileend();

		task.synchronize();

		if (parts.size() > 0) Workspace.BulkMoveTo(parts, cframes);
	}
}

export default Simulation;
