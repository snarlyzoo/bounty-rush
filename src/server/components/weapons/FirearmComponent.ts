import { Component } from "@flamework/components";
import { FirearmAttributes, FirearmInstance } from "shared/types/weapons";
import WeaponComponent from "./WeaponComponent";

@Component({ tag: "Firearm" })
class FirearmComponent extends WeaponComponent<FirearmAttributes, FirearmInstance> {}

export default FirearmComponent;
