import { Components } from "@flamework/components";
import { AbstractConstructorRef } from "@flamework/components/out/utility";

export const getSingleComponent = <T extends object>(
	components: Components,
	componentClass: AbstractConstructorRef<T>,
	instance: Instance,
	componentName?: string,
): T => {
	const foundComponents = components.getComponents(instance, componentClass);
	if (foundComponents.size() === 0) throw `${componentName ?? "Component"} not found`;
	if (foundComponents.size() > 1) throw `More than one ${componentName ?? "Component"} found`;
	return foundComponents[0];
};
