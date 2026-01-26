import React, { useEffect, useState } from "@rbxts/react";
import { Players } from "@rbxts/services";
import TextLabel from "client/ui/components/TextLabel";

const DeathScreen = (): React.Element => {
	const [respawnTimer, setRespawnTimer] = useState<number>(0);

	useEffect(() => {
		let cancelled = false;
		task.spawn(() => {
			let timer = Players.RespawnTime;
			while (timer > 0 && !cancelled) {
				setRespawnTimer(timer--);
				task.wait(1);
			}
		});

		return () => {
			cancelled = true;
		};
	}, []);

	return (
		<screengui IgnoreGuiInset={true} ResetOnSpawn={false}>
			<frame BackgroundColor3={new Color3(1, 0, 0)} BackgroundTransparency={0.5} Size={UDim2.fromScale(1, 1)}>
				<TextLabel
					AnchorPoint={new Vector2(0.5, 1)}
					BackgroundTransparency={1}
					Position={UDim2.fromScale(0.5, 0.33)}
					Size={UDim2.fromScale(1, 0.1)}
					Text="You Died"
				/>
				<TextLabel
					AnchorPoint={new Vector2(0.5, 0)}
					BackgroundTransparency={1}
					Position={UDim2.fromScale(0.5, 0.33)}
					Size={UDim2.fromScale(1, 0.033)}
					Text={`Respawning in ${respawnTimer} seconds...`}
				/>
			</frame>
		</screengui>
	);
};

export default DeathScreen;
