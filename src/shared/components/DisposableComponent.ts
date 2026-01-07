import { BaseComponent } from "@flamework/components";
import { Janitor } from "@rbxts/janitor";

class DisposableComponent<A extends {}, I extends Instance> extends BaseComponent<A, I> {
	protected janitor = new Janitor();

	override destroy(): void {
		super.destroy();
		this.janitor.Cleanup();
	}
}

export default DisposableComponent;
