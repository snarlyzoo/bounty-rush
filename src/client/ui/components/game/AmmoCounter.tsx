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
	const [isReloading, setIsReloading] = useState<boolean>(false);
	const [reloadTime, setReloadTime] = useState<number>(0);
	const [dotCount, setDotCount] = useState<number>(0);

	useEffect(() => {
		setAmmoCount(firearm.attributes.AmmoCount);
		setReloadTime(firearm.attributes.ReloadTime);
		const connections = [
			firearm.onAttributeChanged("AmmoCount", (newValue) => setAmmoCount(newValue)),
			firearm.IsReloadingChanged.Connect((isReloading) => {
				setIsReloading(isReloading);
				if (isReloading) setDotCount(0);
			}),
		];
		return () => connections.forEach((connection) => connection.Disconnect());
	}, [firearm]);

	useEffect(() => {
		if (!isReloading) return;

		let cancelled = false;
		task.spawn(() => {
			while (isReloading && !cancelled) {
				setDotCount((prev) => prev + 1);
				task.wait(reloadTime / 3);
			}
		});
		return () => {
			cancelled = true;
		};
	}, [isReloading, reloadTime]);

	return (
		<TextLabel
			AnchorPoint={AnchorPoint}
			BackgroundColor3={BackgroundColor3}
			BackgroundTransparency={BackgroundTransparency}
			Position={Position}
			Size={Size}
			Text={isReloading ? ".".rep(dotCount) : `${ammoCount}/${firearm.attributes.MagazineSize}`}
			TextXAlignment={TextXAlignment}
			TextYAlignment={TextYAlignment}
		/>
	);
};

export default AmmoCounter;
