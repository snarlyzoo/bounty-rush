import { Component } from "@flamework/components";
import { ShotgunAttributes } from "shared/types/weapons";
import HitscanFirearmComponent from "./HitscanFirearmComponent";

@Component({ tag: "Shotgun" })
class ShotgunComponent extends HitscanFirearmComponent<ShotgunAttributes> {}

export default ShotgunComponent;
