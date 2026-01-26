import React, { useEffect, useState } from "@rbxts/react";
import { WeaponCharacterComponent } from "client/components/characters";
import HealthBar from "./HealthBar";

interface CharacterStatsProps {
	weaponCharacter: WeaponCharacterComponent;
}

const CharacterStats = ({ weaponCharacter }: CharacterStatsProps): React.Element => {
	const [health, setHealth] = useState<number>(0);
	const [maxHealth, setMaxHealth] = useState<number>(0);

	useEffect(() => {
		setHealth(weaponCharacter.instance.Humanoid.Health);
		setMaxHealth(weaponCharacter.instance.Humanoid.MaxHealth);
		const connection = weaponCharacter.instance.Humanoid.HealthChanged.Connect((newHealth) => setHealth(newHealth));
		return () => connection.Disconnect();
	}, [weaponCharacter]);

	return (
		<frame
			AnchorPoint={new Vector2(0, 1)}
			BackgroundTransparency={1}
			Position={UDim2.fromScale(0, 1)}
			Size={UDim2.fromScale(0.25, 0.1)}
		>
			<uiaspectratioconstraint AspectRatio={3} DominantAxis={Enum.DominantAxis.Height} />
			<uipadding PaddingBottom={new UDim(0.1)} PaddingLeft={new UDim(0.033)} />

			<HealthBar
				health={health}
				maxHealth={maxHealth}
				AnchorPoint={new Vector2(0, 1)}
				Position={UDim2.fromScale(0, 1)}
				Size={UDim2.fromScale(1, 0.33)}
			></HealthBar>
		</frame>
	);
};

export default CharacterStats;
