import React from "@rbxts/react";
import { WeaponCharacterComponent } from "client/components/characters";
import { Crosshair, CharacterStats, WeaponSlot } from "client/ui/components/game";

interface GameScreenProps {
	weaponCharacter: WeaponCharacterComponent;
}

const GameScreen = ({ weaponCharacter }: GameScreenProps): React.Element => {
	return (
		<screengui IgnoreGuiInset={true} ResetOnSpawn={false}>
			<Crosshair />
			<CharacterStats weaponCharacter={weaponCharacter} />
			<WeaponSlot weaponCharacter={weaponCharacter} />
		</screengui>
	);
};

export default GameScreen;
