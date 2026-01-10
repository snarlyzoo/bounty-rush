import { Component } from "@flamework/components";
import { WeaponComponent } from "server/components/weapons";
import { FirearmAttributes, FirearmInstance } from "shared/types/weapons";

@Component()
abstract class FirearmComponent<A extends FirearmAttributes, I extends FirearmInstance> extends WeaponComponent<A, I> {}

export default FirearmComponent;
