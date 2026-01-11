import { Component } from "@flamework/components";
import { WeaponComponent } from "shared/components/weapons";
import { FirearmAttributes, FirearmInstance } from "shared/types/weapons";

@Component()
abstract class FirearmComponent<
	A extends FirearmAttributes = FirearmAttributes,
	I extends FirearmInstance = FirearmInstance,
> extends WeaponComponent<A, I> {}

export default FirearmComponent;
