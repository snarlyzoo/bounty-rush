import { Modding, Reflect } from "@flamework/core";

/**
 * @metadata flamework:implements flamework:parameters
 */
export const Manager = Modding.createDecorator("Class", (descriptor) =>
	Reflect.defineMetadata(descriptor.object, "flamework:singleton", true),
);

export interface OnSimulation {
	onSimulation(deltaTime: number): void;
}
