import { BaseComponent, Component } from "@flamework/components";
import { TweenService } from "@rbxts/services";
import CameraController from "client/controllers/CameraController";
import { TiltCharacters } from "shared/constants/characters";
import { CHARACTER_TILT_SEND_RATE } from "shared/network";
import { R6CharacterInstance } from "shared/types/characters";

@Component()
class TiltCharacterComponent extends BaseComponent<{}, R6CharacterInstance> {
	constructor(private cameraController: CameraController) {
		super();
	}

	private tweenInfo = new TweenInfo(CHARACTER_TILT_SEND_RATE + 0.01, Enum.EasingStyle.Quad, Enum.EasingDirection.Out);

	private lastAngle = 0;

	update(angle?: number): void {
		if (angle !== undefined && angle === this.lastAngle) return;

		if (
			this.cameraController.camera.CFrame.Position.sub(this.instance.GetPivot().Position).Magnitude >
			TiltCharacters.MAX_RENDER_DISTANCE
		)
			return;

		const target = angle ?? this.lastAngle;

		TweenService.Create(this.instance.Torso.Neck, this.tweenInfo, {
			C0: TiltCharacters.R6_JOINT_CFRAMES.Neck.mul(CFrame.Angles(target + math.rad(-90), 0, math.rad(180))),
		}).Play();

		const toolJoint = this.instance.Torso.FindFirstChild("ToolJoint");
		if (toolJoint !== undefined && toolJoint.IsA("Motor6D")) {
			const tool = toolJoint.Part1?.Parent;

			let leftShoulderC0 = TiltCharacters.R6_JOINT_CFRAMES["Left Shoulder"];
			let rightShoulderC0 = TiltCharacters.R6_JOINT_CFRAMES["Right Shoulder"];
			let toolJointC0;
			if (tool !== undefined) {
				if (tool.GetAttribute("TwoHanded") === true)
					leftShoulderC0 = leftShoulderC0.mul(CFrame.Angles(0, 0, -target));
				rightShoulderC0 = rightShoulderC0.mul(CFrame.Angles(0, 0, target));
				toolJointC0 = rightShoulderC0.mul(new CFrame(0, -0.5, -1).mul(CFrame.Angles(0, -math.rad(90), 0)));
			}

			/**
			 * Tween the shoulder joints only if the new C0 differs from the current C0.
			 * This ensures the shoulders return to their original position when the tool is unequipped,
			 * while avoiding redundant tweening afterward.
			 */
			if (this.instance.Torso["Left Shoulder"].C0 !== leftShoulderC0)
				TweenService.Create(this.instance.Torso["Left Shoulder"], this.tweenInfo, {
					C0: leftShoulderC0,
				}).Play();
			if (this.instance.Torso["Right Shoulder"].C0 !== rightShoulderC0)
				TweenService.Create(this.instance.Torso["Right Shoulder"], this.tweenInfo, {
					C0: rightShoulderC0,
				}).Play();

			if (toolJointC0) TweenService.Create(toolJoint, this.tweenInfo, { C0: toolJointC0 }).Play();
		}

		this.lastAngle = target;
	}
}

export default TiltCharacterComponent;
