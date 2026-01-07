import { BaseComponent, Component } from "@flamework/components";
import { TweenService } from "@rbxts/services";
import CameraController from "client/controllers/CameraController";
import { TiltCharacters } from "shared/constants/movement";
import { TiltCharacterInstance } from "shared/types/movement";

@Component()
class TiltCharacterComponent extends BaseComponent<{}, TiltCharacterInstance> {
	private readonly R15_JOINT_CFRAMES = {
		Neck: new CFrame(0, 1, 0),
		LeftShoulder: new CFrame(-1, 0.5, 0),
		RightShoulder: new CFrame(1, 0.5, 0),
	} as const;

	constructor(private cameraController: CameraController) {
		super();
	}

	private tweenInfo = new TweenInfo(
		TiltCharacters.UPDATE_SEND_RATE + 0.01,
		Enum.EasingStyle.Quad,
		Enum.EasingDirection.Out,
	);

	private lastAngle = 0;

	update(angle?: number): void {
		if (
			this.cameraController.camera.CFrame.Position.sub(this.instance.GetPivot().Position).Magnitude >
			TiltCharacters.MAX_RENDER_DISTANCE
		)
			return;

		const target = angle ?? this.lastAngle;

		TweenService.Create(this.instance.Head.Neck, this.tweenInfo, {
			C0: this.R15_JOINT_CFRAMES.Neck.mul(CFrame.Angles(target, 0, 0)),
		}).Play();

		if (this.instance.UpperTorso.ToolJoint !== undefined) {
			const tool = this.instance.UpperTorso.ToolJoint.Part1?.Parent;

			let leftShoulderC0 = this.R15_JOINT_CFRAMES.LeftShoulder;
			let rightShoulderC0 = this.R15_JOINT_CFRAMES.RightShoulder;
			let toolJointC0;
			if (tool !== undefined) {
				leftShoulderC0 = leftShoulderC0.mul(CFrame.Angles(target, 0, 0));
				rightShoulderC0 = rightShoulderC0.mul(CFrame.Angles(target, 0, 0));
				toolJointC0 = rightShoulderC0.mul(new CFrame(-1, -0.5, 0));
			}

			/**
			 * Tweens the shoulder joints only if the new C0 differs from the current C0.
			 * This ensures the shoulders return to their original position when the tool is unequipped,
			 * while avoiding redundant tweening afterward.
			 */
			if (this.instance.RightUpperArm.RightShoulder.C0 !== rightShoulderC0) {
				if (tool === undefined || tool.GetAttribute("TwoHanded") === true) {
					TweenService.Create(this.instance.LeftUpperArm.LeftShoulder, this.tweenInfo, {
						C0: leftShoulderC0,
					}).Play();
				}
				TweenService.Create(this.instance.RightUpperArm.RightShoulder, this.tweenInfo, {
					C0: rightShoulderC0,
				}).Play();
			}

			if (toolJointC0) {
				TweenService.Create(this.instance.UpperTorso.ToolJoint, this.tweenInfo, { C0: toolJointC0 }).Play();
			}
		}
	}
}

export default TiltCharacterComponent;
