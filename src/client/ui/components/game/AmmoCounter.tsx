import React, { useEffect, useState } from "@rbxts/react";
import { FirearmClientComponent } from "client/components/weapons/firearms";
import { TextLabel } from "client/ui/components";

interface AmmoCounterProps {
	firearm: FirearmClientComponent;
	AnchorPoint?: Vector2;
	BackgroundColor3?: Color3;
	BackgroundTransparency?: number;
	Position?: UDim2;
	Size?: UDim2;
	TextXAlignment?: Enum.TextXAlignment;
	TextYAlignment?: Enum.TextYAlignment;
}

const AmmoCounter = ({
	firearm,
	AnchorPoint,
	BackgroundColor3,
	BackgroundTransparency,
	Position,
	Size,
	TextXAlignment,
	TextYAlignment,
}: AmmoCounterProps): React.Element => {
	const [ammoCount, setAmmoCount] = useState<number>(0);

	useEffect(() => {
		setAmmoCount(firearm.attributes.AmmoCount);
		const connection = firearm.onAttributeChanged("AmmoCount", (newValue) => setAmmoCount(newValue));
		return () => connection.Disconnect();
	}, [firearm]);

	return (
		<TextLabel
			AnchorPoint={AnchorPoint}
			BackgroundColor3={BackgroundColor3}
			BackgroundTransparency={BackgroundTransparency}
			Position={Position}
			Size={Size}
			Text={`${ammoCount}/${firearm.attributes.MagazineSize}`}
			TextXAlignment={TextXAlignment}
			TextYAlignment={TextYAlignment}
		/>
	);
};

export default AmmoCounter;
