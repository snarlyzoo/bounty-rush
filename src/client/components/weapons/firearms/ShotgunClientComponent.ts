import { Component } from "@flamework/components";
import { ShotgunAttributes } from "shared/types/weapons";
import HitscanFirearmClientComponent from "./HitscanFirearmClientComponent";
import { Events } from "client/network";

@Component({ tag: "Shotgun" })
class ShotgunClientComponent extends HitscanFirearmClientComponent<ShotgunAttributes> {
	override fire() {
		const cameraCFrame = this.cameraController.camera.CFrame;

		const origin = cameraCFrame.Position;
		const direction = cameraCFrame.LookVector;

		const directions: Vector3[] = [];
		const raycastResults: (RaycastResult | false)[] = [];
		for (let i = 0; i < this.attributes.PelletCount; i++) {
			const angle = math.rad(this.attributes.SpreadAngle);
			const randomX = (math.random() - 0.5) * angle;
			const randomY = (math.random() - 0.5) * angle;

			const spreadDirection = CFrame.lookAt(Vector3.zero, direction).mul(
				CFrame.Angles(randomY, randomX, 0),
			).LookVector;
			directions.push(spreadDirection);

			const raycastResult = this.fireBullet(origin, spreadDirection, false);
			if (raycastResult) this.onImpact(raycastResult);
			raycastResults.push(raycastResult ?? false);
		}

		this.weaponVFXManager.renderFireEffects(this);

		this.characterAnimationTracks.Fire?.Play(0);
		this.viewmodelAnimationTracks.Fire?.Play(0);

		this.weaponCharacter?.instance.HumanoidRootPart.ApplyImpulse(direction.Unit.mul(-this.attributes.RecoilForce));

		Events.FireHitscanCluster(origin, directions, raycastResults);
	}
}

export default ShotgunClientComponent;
