import React from "@rbxts/react";
import WeaponSlot from "client/ui/components/WeaponSlot";
import useWeaponCharacter from "client/ui/hooks/useWeaponCharacter";

const GameScreen = (): React.Element => {
	const weaponCharacter = useWeaponCharacter();

	return (
		<screengui ResetOnSpawn={false}>
			{weaponCharacter && <WeaponSlot weaponCharacter={weaponCharacter} />}
		</screengui>
	);
};

export default GameScreen;
