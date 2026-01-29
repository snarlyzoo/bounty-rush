import { HIP_HEIGHT, MovementColliderConfig } from "shared/constants/movement";
import { MovementColliderInstance } from "shared/types/movement";

export const createControllerManager = (character: Model, rootPart: BasePart): ControllerManager => {
	const controllerManager = new Instance("ControllerManager");
	controllerManager.RootPart = rootPart;

	const airController = new Instance("AirController");
	airController.BalanceRigidityEnabled = true;
	airController.MaintainLinearMomentum = true;
	airController.MaintainAngularMomentum = false;
	airController.Parent = controllerManager;

	const groundController = new Instance("GroundController");
	groundController.BalanceRigidityEnabled = true;
	groundController.GroundOffset = HIP_HEIGHT;
	groundController.Parent = controllerManager;

	const groundSensor = new Instance("ControllerPartSensor");
	groundSensor.Name = "GroundSensor";
	groundSensor.SensorMode = Enum.SensorMode.Floor;
	groundSensor.UpdateType = Enum.SensorUpdateType.Manual;
	groundSensor.Parent = rootPart;

	const wallSensor = new Instance("ControllerPartSensor");
	wallSensor.Name = "WallSensor";
	wallSensor.SensorMode = Enum.SensorMode.Ladder;
	wallSensor.UpdateType = Enum.SensorUpdateType.Manual;
	wallSensor.Parent = rootPart;

	controllerManager.GroundSensor = groundSensor;
	controllerManager.Parent = character;

	return controllerManager;
};

export const createMovementCollider = (character: Model, rootPart: BasePart): MovementColliderInstance => {
	const movementCollider = new Instance("Model");
	movementCollider.Name = "MovementCollider";

	const cylinder = new Instance("Part");
	cylinder.Name = "Cylinder";
	cylinder.Size = MovementColliderConfig.Cylinder.SIZE;
	cylinder.Shape = Enum.PartType.Cylinder;

	const lowerSphere = new Instance("Part");
	lowerSphere.Name = "LowerSphere";
	lowerSphere.Size = MovementColliderConfig.LowerSphere.SIZE;
	lowerSphere.Shape = Enum.PartType.Ball;

	const upperSphere = new Instance("Part");
	upperSphere.Name = "UpperSphere";
	upperSphere.Size = MovementColliderConfig.UpperSphere.SIZE;
	upperSphere.Shape = Enum.PartType.Ball;

	for (const part of [cylinder, lowerSphere, upperSphere]) {
		part.CastShadow = false;
		part.Transparency = 1;
		part.CustomPhysicalProperties = new PhysicalProperties(0.7, 0, 0, 100, 100);
		part.Massless = true;
		part.Parent = movementCollider;
	}

	const colliderWeld = new Instance("Weld");
	colliderWeld.Name = "ColliderWeld";
	colliderWeld.C0 = MovementColliderConfig.C0;
	colliderWeld.Part0 = rootPart;
	colliderWeld.Part1 = lowerSphere;
	colliderWeld.Parent = lowerSphere;

	const cylinderWeld = new Instance("Weld");
	cylinderWeld.Name = "CylinderWeld";
	cylinderWeld.C0 = MovementColliderConfig.Cylinder.C0;
	cylinderWeld.Part0 = lowerSphere;
	cylinderWeld.Part1 = cylinder;
	cylinderWeld.Parent = lowerSphere;

	const upperSphereWeld = new Instance("Weld");
	upperSphereWeld.Name = "UpperSphereWeld";
	upperSphereWeld.C0 = MovementColliderConfig.UpperSphere.C0;
	upperSphereWeld.Part0 = lowerSphere;
	upperSphereWeld.Part1 = upperSphere;
	upperSphereWeld.Parent = lowerSphere;

	movementCollider.PrimaryPart = lowerSphere;
	movementCollider.Parent = character;

	return movementCollider as MovementColliderInstance;
};
