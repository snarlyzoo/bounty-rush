import React from "@rbxts/react";
import CharacterStats from "client/ui/components/CharacterStats";
import WeaponSlot from "client/ui/components/WeaponSlot";
import useWeaponCharacter from "client/ui/hooks/useWeaponCharacter";

const GameScreen = (): React.Element => {
	const weaponCharacter = useWeaponCharacter();

	return (
		<screengui ResetOnSpawn={false}>
			{weaponCharacter && <CharacterStats weaponCharacter={weaponCharacter} />}
			{weaponCharacter && <WeaponSlot weaponCharacter={weaponCharacter} />}
		</screengui>
	);
};

export default GameScreen;
