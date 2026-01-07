import { Component } from "@flamework/components";
import { OnStart } from "@flamework/core";
import DisposableComponent from "shared/components/DisposableComponent";
import { WeaponAttributes, WeaponInstance } from "shared/types/weapons";

@Component({ tag: "DroppedWeapon" })
class DroppedItemComponent extends DisposableComponent<WeaponAttributes, WeaponInstance> implements OnStart {
	private proximityPrompt = new Instance("ProximityPrompt");

	onStart(): void {
		this.proximityPrompt.ActionText = "Pick Up";
		this.proximityPrompt.KeyboardKeyCode = Enum.KeyCode.F;
		this.proximityPrompt.ObjectText = this.instance.Name;
		this.proximityPrompt.Parent = this.instance;

		this.proximityPrompt.Triggered.Connect((player) => {
			this.instance.RemoveTag("DroppedWeapon");

			print(`${this.instance.Name} picked up by ${player.Name}`);
		});

		this.janitor.Add(this.proximityPrompt);
	}
}

export default DroppedItemComponent;
