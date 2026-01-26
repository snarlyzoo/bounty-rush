import { Controller, OnStart, OnTick } from "@flamework/core";
import { StarterGui, UserInputService, Workspace } from "@rbxts/services";

@Controller()
class CameraController implements OnStart, OnTick {
	readonly camera = new Instance("Camera");

	private isDevConsoleRegistered = false;

	onStart() {
		this.camera.CameraType = Enum.CameraType.Scriptable;
		this.camera.Parent = Workspace;

		Workspace.CurrentCamera = this.camera;

		print("CameraController started");
	}

	onTick(): void {
		if (!this.isDevConsoleRegistered) {
			const [success] = pcall(() => StarterGui.GetCore("DevConsoleVisible"));
			this.isDevConsoleRegistered = success;
		}
		UserInputService.MouseBehavior =
			this.isDevConsoleRegistered && StarterGui.GetCore("DevConsoleVisible")
				? Enum.MouseBehavior.Default
				: Enum.MouseBehavior.LockCenter;
	}
}

export default CameraController;
