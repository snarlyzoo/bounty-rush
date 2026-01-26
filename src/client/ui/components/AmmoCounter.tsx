import React, { useEffect, useState } from "@rbxts/react";
import { FirearmClientComponent } from "client/components/weapons/firearms";

interface AmmoCounterProps {
	firearm: FirearmClientComponent;
}

const AmmoCounter = ({ firearm }: AmmoCounterProps): React.Element => {
	const [ammoCount, setAmmoCount] = useState<number>(0);

	useEffect(() => {
		setAmmoCount(firearm.getAmmoCount());
		const connections = [
			firearm.Fired.Connect(() => setAmmoCount(firearm.getAmmoCount())),
			firearm.Reloaded.Connect(() => setAmmoCount(firearm.getAmmoCount())),
		];
		return () => connections.forEach((connection) => connection.Disconnect());
	}, [firearm]);

	return (
		<textlabel
			AnchorPoint={new Vector2(1, 1)}
			BackgroundTransparency={1}
			Position={UDim2.fromScale(1, 1)}
			Size={UDim2.fromScale(1, 1)}
			Font={Enum.Font.Arcade}
			Text={`${ammoCount}/${firearm.attributes.MagazineSize}`}
			TextColor3={new Color3(1, 1, 1)}
			TextScaled={true}
			TextXAlignment={Enum.TextXAlignment.Right}
			TextYAlignment={Enum.TextYAlignment.Bottom}
		>
			<uistroke
				LineJoinMode={Enum.LineJoinMode.Miter}
				StrokeSizingMode={Enum.StrokeSizingMode.ScaledSize}
				Thickness={0.05}
			/>
		</textlabel>
	);
};

export default AmmoCounter;
