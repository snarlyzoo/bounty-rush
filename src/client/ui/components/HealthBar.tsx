import React from "@rbxts/react";

interface HealthBarProps {
	health: number;
	maxHealth: number;
	Size?: UDim2;
}

const getHealthColor = (percent: number): Color3 => {
	if (percent > 0.66) {
		return new Color3(0, 1, 0);
	} else if (percent > 0.33) {
		return new Color3(0, 1, 0).Lerp(new Color3(1, 1, 0), 1 - (percent - 0.33) / 0.33);
	} else {
		return new Color3(1, 1, 0).Lerp(new Color3(1, 0, 0), 1 - percent / 0.33);
	}
};

const HealthBar = ({ health, maxHealth, Size }: HealthBarProps): React.Element => {
	return (
		<frame
			AnchorPoint={new Vector2(0, 1)}
			BackgroundColor3={new BrickColor("Dark stone grey").Color}
			BorderSizePixel={0}
			Position={UDim2.fromScale(0, 1)}
			Size={Size ?? UDim2.fromScale(1, 1)}
		>
			<frame
				AnchorPoint={new Vector2(0, 0.5)}
				BackgroundColor3={getHealthColor(health / maxHealth)}
				BorderSizePixel={0}
				Position={UDim2.fromScale(0, 0.5)}
				Size={UDim2.fromScale(health / maxHealth, 1)}
			/>
			<frame BackgroundTransparency={1} Size={UDim2.fromScale(1, 1)}>
				<uistroke
					BorderStrokePosition={Enum.BorderStrokePosition.Inner}
					LineJoinMode={Enum.LineJoinMode.Miter}
					StrokeSizingMode={Enum.StrokeSizingMode.ScaledSize}
					Thickness={0.33}
				/>
			</frame>

			<textlabel
				AnchorPoint={new Vector2(0, 0.5)}
				BackgroundTransparency={1}
				Position={UDim2.fromScale(1.033, 0.5)}
				Size={UDim2.fromScale(0.33, 1)}
				Font={Enum.Font.Arcade}
				Text={`${math.round(health)}`}
				TextColor3={new Color3(1, 1, 1)}
				TextScaled={true}
				TextXAlignment={Enum.TextXAlignment.Left}
			>
				<uistroke
					LineJoinMode={Enum.LineJoinMode.Miter}
					StrokeSizingMode={Enum.StrokeSizingMode.ScaledSize}
					Thickness={0.1}
				/>
			</textlabel>
		</frame>
	);
};

export default HealthBar;
