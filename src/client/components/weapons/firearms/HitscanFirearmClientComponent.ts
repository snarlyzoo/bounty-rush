import { Component } from "@flamework/components";
import { Workspace } from "@rbxts/services";
import { Events } from "client/network";
import { HitscanFirearmAttributes, HitscanFirearmInstance } from "shared/types/weapons";
import FirearmClientComponent from "./FirearmClientComponent";

@Component()
abstract class HitscanFirearmClientComponent<
	A extends HitscanFirearmAttributes = HitscanFirearmAttributes,
> extends FirearmClientComponent<A, HitscanFirearmInstance> {
	override fireBullet(origin: Vector3, direction: Vector3, network = true): RaycastResult | undefined {
		const velocity = direction.Unit.mul(this.attributes.HitscanRange);
		const raycastResult = Workspace.Raycast(origin, velocity, this.raycastParams);
		if (raycastResult) this.onImpact(raycastResult);

		const prefab = this.instance.BeamPrefab.Value;
		if (prefab && prefab.IsA("Beam")) {
			this.weaponVFXManager.renderBeam(
				this.instance.Handle.Barrel.WorldPosition,
				raycastResult ? raycastResult.Position : origin.add(velocity),
				prefab,
			);
		} else {
			warn(`BeamPrefab is not a Beam for firearm ${this.instance.Name}`);
		}

		if (network) Events.FireHitscan(origin, direction, raycastResult);

		return raycastResult;
	}
}

export default HitscanFirearmClientComponent;
