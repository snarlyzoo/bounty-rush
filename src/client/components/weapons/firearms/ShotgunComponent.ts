import { Players } from "@rbxts/services";
import { Component } from "@flamework/components";
import { ShotgunAttributes } from "shared/types/weapons";
import HitscanFirearmComponent from "./HitscanFirearmComponent";

@Component({
	tag: "Shotgun",
	predicate: (instance) => instance.Parent === Players.LocalPlayer.FindFirstChildOfClass("Backpack"),
})
class ShotgunComponent extends HitscanFirearmComponent<ShotgunAttributes> {
	override fire(): void {
		const cameraCFrame = this.cameraController.camera.CFrame;

		const origin = cameraCFrame.Position;
		const direction = cameraCFrame.LookVector;

		for (let i = 0; i < this.attributes.PelletCount; i++) {
			const angle = math.rad(this.attributes.SpreadAngle);
			const randomX = (math.random() - 0.5) * angle;
			const randomY = (math.random() - 0.5) * angle;

			const spreadDirection = CFrame.lookAt(Vector3.zero, direction).mul(
				CFrame.Angles(randomY, randomX, 0),
			).LookVector;

			this.fireBullet(origin, spreadDirection);
		}

		this.characterAnimationTracks.Fire?.Play(0);
		this.viewmodelAnimationTracks.Fire?.Play(0);

		this.weaponCharacter?.instance.HumanoidRootPart.ApplyImpulse(direction.Unit.mul(-this.attributes.RecoilForce));
	}
}

export default ShotgunComponent;
