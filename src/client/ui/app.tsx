import React from "@rbxts/react";
import GameScreen from "./screens/GameScreen";
import useWeaponCharacter from "./hooks/useWeaponCharacter";
import DeathScreen from "./screens/DeathScreen";

const App = (): React.Element => {
	const weaponCharacter = useWeaponCharacter();

	return weaponCharacter ? <GameScreen weaponCharacter={weaponCharacter} /> : <DeathScreen />;
};

export default App;
