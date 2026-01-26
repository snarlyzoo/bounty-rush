import React from "@rbxts/react";

const Crosshair = (): React.Element => {
	return (
		<frame
			AnchorPoint={new Vector2(0.5, 0.5)}
			BackgroundTransparency={1}
			Position={UDim2.fromScale(0.5, 0.5)}
			Size={UDim2.fromScale(0.05, 0.025)}
		>
			<uiaspectratioconstraint DominantAxis={Enum.DominantAxis.Height} />

			<frame
				AnchorPoint={new Vector2(0.5, 1)}
				BackgroundColor3={new Color3(1, 1, 1)}
				BorderSizePixel={0}
				Position={UDim2.fromScale(0.5, 0.4)}
				Size={UDim2.fromScale(0.05, 0.4)}
			/>
			<frame
				AnchorPoint={new Vector2(1, 0.5)}
				BackgroundColor3={new Color3(1, 1, 1)}
				BorderSizePixel={0}
				Position={UDim2.fromScale(0.4, 0.5)}
				Size={UDim2.fromScale(0.4, 0.05)}
			/>
			<frame
				AnchorPoint={new Vector2(0.5, 0)}
				BackgroundColor3={new Color3(1, 1, 1)}
				BorderSizePixel={0}
				Position={UDim2.fromScale(0.5, 0.6)}
				Size={UDim2.fromScale(0.05, 0.4)}
			/>
			<frame
				AnchorPoint={new Vector2(0, 0.5)}
				BackgroundColor3={new Color3(1, 1, 1)}
				BorderSizePixel={0}
				Position={UDim2.fromScale(0.6, 0.5)}
				Size={UDim2.fromScale(0.4, 0.05)}
			/>
		</frame>
	);
};

export default Crosshair;
