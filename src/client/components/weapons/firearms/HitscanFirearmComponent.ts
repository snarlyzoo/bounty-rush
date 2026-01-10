import { Component } from "@flamework/components";
import { RunService, Workspace } from "@rbxts/services";
import { Events } from "client/network";
import { HitscanFirearmAttributes, HitscanFirearmInstance } from "shared/types/weapons";
import FirearmComponent from "./FirearmComponent";

@Component()
abstract class HitscanFirearmComponent<
	A extends HitscanFirearmAttributes = HitscanFirearmAttributes,
> extends FirearmComponent<A, HitscanFirearmInstance> {
	override fireBullet(origin: Vector3, direction: Vector3): void {
		const velocity = direction.Unit.mul(this.attributes.HitscanRange);
		const raycastResult = Workspace.Raycast(origin, velocity, this.raycastParams);
		if (raycastResult) this.onImpact(raycastResult);

		const prefab = this.instance.BeamPrefab.Value;
		if (prefab && prefab.IsA("Beam")) {
			task.spawn(() => {
				const attachment0 = new Instance("Attachment");
				attachment0.Position = this.instance.Handle.Barrel.WorldPosition;
				attachment0.Parent = Workspace.Terrain;

				const attachment1 = new Instance("Attachment");
				attachment1.Position = raycastResult ? raycastResult.Position : origin.add(velocity);
				attachment1.Parent = Workspace.Terrain;

				const beam = prefab.Clone();
				beam.Attachment0 = attachment0;
				beam.Attachment1 = attachment1;
				beam.Parent = Workspace.Terrain;

				RunService.PostSimulation.Wait();

				attachment0.Destroy();
				attachment1.Destroy();
				beam.Destroy();
			});
		} else {
			warn("BeamPrefab is not a Beam");
		}

		Events.FireHitscan(origin, direction);
	}
}

export default HitscanFirearmComponent;
