import { Controller, OnStart } from "@flamework/core";
import { Players, Workspace } from "@rbxts/services";

@Controller()
class CameraController implements OnStart {
	readonly camera = new Instance("Camera");

	onStart() {
		this.camera.CameraType = Enum.CameraType.Scriptable;
		this.camera.Parent = Workspace;

		Workspace.CurrentCamera = this.camera;

		print("CameraController started");
	}

	changeCameraMode(cameraMode: Enum.CameraMode) {
		Players.LocalPlayer.CameraMode = cameraMode;
	}

	changeCameraType(cameraType: Enum.CameraType) {
		this.camera.CameraType = cameraType;
	}

	setCameraSubject(cameraSubject: Humanoid | BasePart | undefined) {
		this.camera.CameraSubject = cameraSubject;
	}
}

export default CameraController;
