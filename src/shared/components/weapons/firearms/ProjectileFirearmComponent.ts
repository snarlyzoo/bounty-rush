import { Component } from "@flamework/components";
import { DEFAULT_PROJECTILE_MODIFIER } from "shared/constants/projectiles";
import { ProjectileFirearmAttributes, ProjectileFirearmInstance } from "shared/types/weapons";
import FirearmComponent from "./FirearmComponent";

@Component({
	tag: "ProjectileFirearm",
	defaults: {
		ProjectileSpeed: DEFAULT_PROJECTILE_MODIFIER.speed,
		ProjectileAcceleration: DEFAULT_PROJECTILE_MODIFIER.acceleration,
		ProjectileLifetime: DEFAULT_PROJECTILE_MODIFIER.lifetime,
	},
})
class ProjectileFirearmComponent<
	A extends ProjectileFirearmAttributes = ProjectileFirearmAttributes,
> extends FirearmComponent<A, ProjectileFirearmInstance> {}

export default ProjectileFirearmComponent;
