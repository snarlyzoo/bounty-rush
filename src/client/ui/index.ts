import React from "@rbxts/react";
import { createRoot, Root } from "@rbxts/react-roblox";
import { Players } from "@rbxts/services";
import App from "./app";

let root: Root | undefined;

export function mountUI(): void {
	const playerGui = Players.LocalPlayer.FindFirstChildOfClass("PlayerGui");
	if (!playerGui) throw "PlayerGui not found";

	if (!root) root = createRoot(playerGui);
	root.render(React.createElement(App));
}

export function unmountUI(): void {
	if (root) {
		root.unmount();
		root = undefined;
	}
}
