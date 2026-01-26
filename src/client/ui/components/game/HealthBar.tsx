import React from "@rbxts/react";
import { TextLabel } from "client/ui/components";

interface HealthBarProps {
	health: number;
	maxHealth: number;
	AnchorPoint?: Vector2;
	Position?: UDim2;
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

const HealthBar = ({ health, maxHealth, AnchorPoint, Position, Size }: HealthBarProps): React.Element => {
	return (
		<frame
			AnchorPoint={AnchorPoint}
			BackgroundColor3={new BrickColor("Dark stone grey").Color}
			BorderSizePixel={0}
			Position={Position}
			Size={Size}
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

			<TextLabel
				AnchorPoint={new Vector2(0, 0.5)}
				BackgroundTransparency={1}
				Position={UDim2.fromScale(1.033, 0.5)}
				Size={UDim2.fromScale(0.33, 1)}
				Text={`${math.round(health)}`}
				TextXAlignment={Enum.TextXAlignment.Left}
			/>
		</frame>
	);
};

export default HealthBar;
