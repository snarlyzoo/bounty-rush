import { Component } from "@flamework/components";
import { Players } from "@rbxts/services";
import { FirearmAttributes, FirearmInstance } from "shared/types/weapons";
import WeaponComponent from "./WeaponComponent";

@Component({
	tag: "Firearm",
	predicate: (instance) => instance.Parent === Players.LocalPlayer.FindFirstChildOfClass("Backpack"),
})
class FirearmComponent extends WeaponComponent<FirearmAttributes, FirearmInstance> {}

export default FirearmComponent;
