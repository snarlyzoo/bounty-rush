import { useFlameworkDependency } from "@rbxts/flamework-react-utils";
import { useEffect, useState } from "@rbxts/react";
import { WeaponCharacterComponent } from "client/components/characters";
import CharacterController from "client/controllers/CharacterController";

const useWeaponCharacter = (): WeaponCharacterComponent | undefined => {
	const characterController = useFlameworkDependency<CharacterController>();
	const [weaponCharacter, setWeaponCharacter] = useState<WeaponCharacterComponent | undefined>(undefined);

	useEffect(() => {
		const connections = [
			characterController.WeaponCharacterAdded.Connect((newWeaponCharacter) =>
				setWeaponCharacter(newWeaponCharacter),
			),
			characterController.CharacterDied.Connect(() => setWeaponCharacter(undefined)),
		];

		const currentWeaponCharacter = characterController.getWeaponCharacter();
		if (currentWeaponCharacter !== undefined) setWeaponCharacter(currentWeaponCharacter);

		return () => connections.forEach((connection) => connection.Disconnect());
	}, [characterController]);

	return weaponCharacter;
};

export default useWeaponCharacter;
