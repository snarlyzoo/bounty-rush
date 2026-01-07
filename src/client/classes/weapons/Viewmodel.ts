import { Players } from "@rbxts/services";
import { Viewmodels } from "shared/constants/weapons";
import { ViewmodelInstance } from "shared/types/weapons";

class Viewmodel {
	static create(character: Model, rootPart: BasePart, humanoid: Humanoid): Viewmodel {
		return new Viewmodel(this.createViewmodelInstance(), character, rootPart, humanoid);
	}

	private static createViewmodelInstance(): ViewmodelInstance {
		const viewmodel = Players.CreateHumanoidModelFromDescription(
			Players.GetHumanoidDescriptionFromUserId(Players.LocalPlayer.UserId),
			Enum.HumanoidRigType.R6,
		);

		const rootPart = viewmodel.FindFirstChild("HumanoidRootPart");
		if (!rootPart || !rootPart.IsA("BasePart")) throw "HumanoidRootPart not found";

		const humanoid = viewmodel.FindFirstChildOfClass("Humanoid");
		if (!humanoid) throw "Humanoid not found";

		const torso = viewmodel.FindFirstChild("Torso");
		if (!torso || !torso.IsA("BasePart")) throw "Torso not found";

		const leftArm = viewmodel.FindFirstChild("Left Arm");
		if (!leftArm || !leftArm.IsA("BasePart")) throw "Left Arm not found";
		const rightArm = viewmodel.FindFirstChild("Right Arm");
		if (!rightArm || !rightArm.IsA("BasePart")) throw "Right Arm not found";

		viewmodel.Name = "Viewmodel";

		rootPart.Anchored = true;
		viewmodel.PrimaryPart = rootPart;

		humanoid.DisplayDistanceType = Enum.HumanoidDisplayDistanceType.None;
		humanoid.EvaluateStateMachine = false;
		humanoid.RequiresNeck = false;

		for (const descendant of viewmodel.GetDescendants()) {
			if (!(descendant.Name in Viewmodels.VALID_DESCENDANTS)) {
				descendant.Destroy();
			} else if (descendant.IsA("BasePart")) {
				descendant.CastShadow = false;
				descendant.CollisionGroup = Viewmodels.COLLISION_GROUP;
				descendant.Massless = true;
			}
		}

		torso.Transparency = 1;

		leftArm.Size = Viewmodels.ARM_SIZE;
		rightArm.Size = Viewmodels.ARM_SIZE;

		const animator = new Instance("Animator");
		animator.Parent = humanoid;

		return viewmodel as ViewmodelInstance;
	}

	constructor(
		readonly instance: ViewmodelInstance,
		private readonly character: Model,
		private readonly rootPart: BasePart,
		private readonly humanoid: Humanoid,
	) {}

	update(cameraCFrame: CFrame): void {
		this.instance.PivotTo(cameraCFrame.add(cameraCFrame.UpVector.mul(Viewmodels.CAMERA_OFFSET_Y)));
	}

	destroy(): void {
		this.instance.Destroy();
	}
}

export default Viewmodel;
