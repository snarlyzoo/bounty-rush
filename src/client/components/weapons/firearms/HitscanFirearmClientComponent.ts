import { Component } from "@flamework/components";
import { Workspace } from "@rbxts/services";
import { Events } from "client/network";
import { HitscanFirearmAttributes, HitscanFirearmInstance } from "shared/types/weapons";
import FirearmClientComponent from "./FirearmClientComponent";

@Component({ tag: "HitscanFirearm" })
class HitscanFirearmClientComponent<
	A extends HitscanFirearmAttributes = HitscanFirearmAttributes,
> extends FirearmClientComponent<A, HitscanFirearmInstance> {
	override fireBullet(origin: Vector3, direction: Vector3, cluster = false): RaycastResult | undefined {
		const velocity = direction.Unit.mul(this.attributes.HitscanRange);
		const raycastResult = Workspace.Raycast(origin, velocity, this.raycastParams);
		if (!cluster && raycastResult) this.onImpact(raycastResult);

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

		if (!cluster) Events.FireHitscan(origin, direction, raycastResult?.Instance, raycastResult?.Position);

		return raycastResult;
	}
}

export default HitscanFirearmClientComponent;
