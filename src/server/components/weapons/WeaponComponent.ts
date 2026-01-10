import { BaseComponent, Component } from "@flamework/components";
import { WeaponAttributes, WeaponInstance } from "shared/types/weapons";

@Component()
abstract class WeaponComponent<
	A extends WeaponAttributes = WeaponAttributes,
	I extends WeaponInstance = WeaponInstance,
> extends BaseComponent<A, I> {}

export default WeaponComponent;
