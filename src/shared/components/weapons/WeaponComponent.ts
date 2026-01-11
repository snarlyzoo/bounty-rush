import { BaseComponent, Component } from "@flamework/components";
import { Players } from "@rbxts/services";
import { WeaponAttributes, WeaponInstance } from "shared/types/weapons";

@Component({ predicate: (instance) => instance.Parent !== Players.LocalPlayer?.FindFirstChildOfClass("Backpack") })
abstract class WeaponComponent<
	A extends WeaponAttributes = WeaponAttributes,
	I extends WeaponInstance = WeaponInstance,
> extends BaseComponent<A, I> {}

export default WeaponComponent;
