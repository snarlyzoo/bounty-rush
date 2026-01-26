import React, { useEffect, useState } from "@rbxts/react";
import { FirearmClientComponent } from "client/components/weapons/firearms";

interface AmmoCounterProps {
	firearm: FirearmClientComponent;
}

const AmmoCounter = ({ firearm }: AmmoCounterProps): React.Element => {
	const [ammoCount, setAmmoCount] = useState<number>(0);

	useEffect(() => {
		setAmmoCount(firearm.attributes.AmmoCount);
		const connection = firearm.onAttributeChanged("AmmoCount", (newValue) => setAmmoCount(newValue));
		return () => connection.Disconnect();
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
				Thickness={0.1}
			/>
		</textlabel>
	);
};

export default AmmoCounter;
