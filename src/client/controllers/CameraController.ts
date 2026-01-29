import { Controller, OnStart } from "@flamework/core";
import { Players, Workspace } from "@rbxts/services";

@Controller()
class CameraController implements OnStart {
	readonly camera = new Instance("Camera");

	onStart() {
		Workspace.CurrentCamera = this.camera;

		print("CameraController started");
	}

	setCameraMode(mode: Enum.CameraMode) {
		Players.LocalPlayer.CameraMode = mode;
	}
}

export default CameraController;
