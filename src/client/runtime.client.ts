import { Flamework } from "@flamework/core";
//import Gizmo from "@rbxts/gizmo";
import { mountUI } from "./ui";

Flamework.addPaths("src/client/components");
Flamework.addPaths("src/client/controllers");
Flamework.addPaths("src/shared/components");

print("Flamework ignite");
Flamework.ignite();

print("Mounting UI...");
mountUI();

//Gizmo.enable();
