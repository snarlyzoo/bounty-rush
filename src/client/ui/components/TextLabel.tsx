import React from "@rbxts/react";

interface TextLabelProps {
	AnchorPoint?: Vector2;
	BackgroundColor3?: Color3;
	BackgroundTransparency?: number;
	Position?: UDim2;
	Size?: UDim2;
	Text?: string;
	TextXAlignment?: Enum.TextXAlignment;
	TextYAlignment?: Enum.TextYAlignment;
}

const TextLabel = ({
	AnchorPoint,
	BackgroundColor3,
	BackgroundTransparency,
	Position,
	Size,
	Text,
	TextXAlignment,
	TextYAlignment,
}: TextLabelProps): React.Element => {
	return (
		<textlabel
			AnchorPoint={AnchorPoint}
			BackgroundColor3={BackgroundColor3}
			BackgroundTransparency={BackgroundTransparency}
			BorderSizePixel={0}
			Position={Position}
			Size={Size}
			Font={Enum.Font.Arcade}
			Text={Text}
			TextColor3={new Color3(1, 1, 1)}
			TextScaled={true}
			TextXAlignment={TextXAlignment}
			TextYAlignment={TextYAlignment}
		>
			<uistroke
				LineJoinMode={Enum.LineJoinMode.Miter}
				StrokeSizingMode={Enum.StrokeSizingMode.ScaledSize}
				Thickness={0.1}
			/>
		</textlabel>
	);
};

export default TextLabel;
