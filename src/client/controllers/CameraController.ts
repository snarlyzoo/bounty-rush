import { Controller, OnStart, OnTick } from "@flamework/core";
import { Workspace } from "@rbxts/services";

@Controller()
class CameraController implements OnStart {
	readonly camera = new Instance("Camera");

	onStart() {
		this.camera.CameraType = Enum.CameraType.Scriptable;
		this.camera.Parent = Workspace;

		Workspace.CurrentCamera = this.camera;

		print("CameraController started");
	}
}

export default CameraController;
