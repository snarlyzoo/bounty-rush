import React, { useEffect, useState } from "@rbxts/react";
import { WeaponCharacterComponent } from "client/components/characters";
import { WeaponClientComponent } from "client/components/weapons";
import { FirearmClientComponent } from "client/components/weapons/firearms";
import { TextLabel } from "client/ui/components";
import AmmoCounter from "./AmmoCounter";

interface WeaponSlotProps {
	weaponCharacter: WeaponCharacterComponent;
}

const WeaponSlot = ({ weaponCharacter }: WeaponSlotProps): React.Element => {
	const [currentWeapon, setCurrentWeapon] = useState<WeaponClientComponent | undefined>(undefined);

	useEffect(() => {
		setCurrentWeapon(weaponCharacter.getCurrentWeapon());
		const connection = weaponCharacter.WeaponEquipped.Connect((weapon) => setCurrentWeapon(weapon));
		return () => connection.Disconnect();
	}, [weaponCharacter]);

	const firearm =
		currentWeapon && currentWeapon instanceof FirearmClientComponent
			? (currentWeapon as FirearmClientComponent)
			: undefined;

	return (
		<frame
			AnchorPoint={new Vector2(1, 1)}
			BackgroundTransparency={1}
			Position={UDim2.fromScale(1, 1)}
			Size={UDim2.fromScale(0.25, 0.1)}
		>
			<uiaspectratioconstraint AspectRatio={3} DominantAxis={Enum.DominantAxis.Height} />
			<uipadding PaddingBottom={new UDim(0.1)} PaddingRight={new UDim(0.033)} />

			{firearm && (
				<AmmoCounter
					firearm={firearm}
					AnchorPoint={new Vector2(1, 1)}
					BackgroundTransparency={1}
					Position={UDim2.fromScale(1, 0.66)}
					Size={UDim2.fromScale(1, 0.66)}
					TextXAlignment={Enum.TextXAlignment.Right}
				/>
			)}
			{currentWeapon && (
				<TextLabel
					AnchorPoint={new Vector2(1, 1)}
					BackgroundTransparency={1}
					Position={UDim2.fromScale(1, 1)}
					Size={UDim2.fromScale(1, 0.33)}
					Text={currentWeapon.instance.Name}
					TextXAlignment={Enum.TextXAlignment.Right}
				/>
			)}
		</frame>
	);
};

export default WeaponSlot;
